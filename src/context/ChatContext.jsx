import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  generateId,
  saveToStorage,
  loadFromStorage,
  getConversationTitle,
} from '../utils/index.js';
import { STORAGE_KEYS, ROLES } from '../constants/index.js';
import { sendMessage, sendMessageStream } from '../services/api.js';
import { useSettings } from './SettingsContext.jsx';
import { useToast } from './ToastContext.jsx';

const ChatContext = createContext(null);

const loadConversations = () =>
  loadFromStorage(STORAGE_KEYS.CONVERSATIONS, []);

const persistConversations = (conversations) =>
  saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations);

export const ChatProvider = ({ children }) => {
  const { settings } = useSettings();
  const { toast } = useToast();

  const [conversations, setConversations] = useState(loadConversations);
  const [activeId, setActiveId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamContent, setStreamContent] = useState('');
  const abortRef = useRef(null);

  // ─── Derived state ──────────────────────────────────────────────────────────
  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  // ─── Helpers ────────────────────────────────────────────────────────────────
  const updateConversations = useCallback((updater) => {
    setConversations((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistConversations(next);
      return next;
    });
  }, []);

  // ─── Conversation CRUD ──────────────────────────────────────────────────────
  const createConversation = useCallback(() => {
    const id = generateId();
    const now = Date.now();
    const conv = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: now,
      updatedAt: now,
      pinned: false,
      favorite: false,
      tokenUsage: 0,
    };
    updateConversations((prev) => [conv, ...prev]);
    setActiveId(id);
    return id;
  }, [updateConversations]);

  const deleteConversation = useCallback(
    (id) => {
      updateConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) setActiveId(null);
    },
    [activeId, updateConversations]
  );

  const renameConversation = useCallback(
    (id, title) => {
      updateConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title } : c))
      );
    },
    [updateConversations]
  );

  const togglePin = useCallback(
    (id) => {
      updateConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
      );
    },
    [updateConversations]
  );

  const toggleFavorite = useCallback(
    (id) => {
      updateConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c))
      );
    },
    [updateConversations]
  );

  const clearAllConversations = useCallback(() => {
    updateConversations([]);
    setActiveId(null);
  }, [updateConversations]);

  // ─── Messaging ──────────────────────────────────────────────────────────────

  const addMessage = useCallback(
    (conversationId, message) => {
      const msg = { ...message, id: generateId(), timestamp: Date.now() };
      updateConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          const messages = [...c.messages, msg];
          return {
            ...c,
            messages,
            updatedAt: Date.now(),
            title:
              c.title === 'New Chat' ? getConversationTitle(messages) : c.title,
          };
        })
      );
      return msg.id;
    },
    [updateConversations]
  );

  const updateMessage = useCallback(
    (conversationId, messageId, updates) => {
      updateConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) =>
              m.id === messageId ? { ...m, ...updates } : m
            ),
          };
        })
      );
    },
    [updateConversations]
  );

  const deleteMessage = useCallback(
    (conversationId, messageId) => {
      updateConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: c.messages.filter((m) => m.id !== messageId),
          };
        })
      );
    },
    [updateConversations]
  );

  // ─── Send ────────────────────────────────────────────────────────────────────

  const sendUserMessage = useCallback(
    async (content, conversationId = activeId) => {
      if (!content.trim()) return;

      // Create conversation if needed
      let convId = conversationId;
      if (!convId) {
        convId = createConversation();
      }

      // Ensure conversation is active
      setActiveId(convId);

      // Add user message
      addMessage(convId, { role: ROLES.USER, content });

      // Build message history for API
      const conv = conversations.find((c) => c.id === convId);
      const history = conv?.messages || [];

      const apiMessages = [
        ...(settings.systemPrompt
          ? [{ role: ROLES.SYSTEM, content: settings.systemPrompt }]
          : []),
        ...history.map((m) => ({ role: m.role, content: m.content })),
        { role: ROLES.USER, content },
      ];

      setIsGenerating(true);
      setStreamContent('');

      const controller = new AbortController();
      abortRef.current = controller;

      if (settings.streamingEnabled) {
        let assistantMsgId = null;

        try {
          await sendMessageStream({
            apiUrl: settings.apiUrl,
            apiKey: settings.apiKey,
            model: settings.model,
            messages: apiMessages,
            temperature: settings.temperature,
            maxTokens: settings.maxTokens,
            topP: settings.topP,
            signal: controller.signal,
            onChunk: (chunk, full) => {
              setStreamContent(full);
            },
            onDone: (fullContent) => {
              setStreamContent('');
              setIsGenerating(false);
              if (fullContent) {
                addMessage(convId, {
                  role: ROLES.ASSISTANT,
                  content: fullContent,
                });
              }
            },
            onError: (err) => {
              setStreamContent('');
              setIsGenerating(false);
              toast.error(err.message || 'Failed to get response. Please try again.');
            },
          });
        } catch (err) {
          setStreamContent('');
          setIsGenerating(false);
          toast.error('An unexpected error occurred.');
        }
      } else {
        try {
          const { content: aiContent, usage } = await sendMessage({
            apiUrl: settings.apiUrl,
            apiKey: settings.apiKey,
            model: settings.model,
            messages: apiMessages,
            temperature: settings.temperature,
            maxTokens: settings.maxTokens,
            topP: settings.topP,
            signal: controller.signal,
          });

          addMessage(convId, {
            role: ROLES.ASSISTANT,
            content: aiContent,
            usage,
          });
        } catch (err) {
          if (err.name !== 'AbortError') {
            toast.error(err.message || 'Failed to get response. Please try again.');
          }
        } finally {
          setIsGenerating(false);
        }
      }
    },
    [
      activeId,
      conversations,
      settings,
      createConversation,
      addMessage,
      toast,
    ]
  );

  const stopGenerating = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsGenerating(false);
    setStreamContent('');
  }, []);

  const regenerateLastResponse = useCallback(async () => {
    if (!activeConversation) return;
    const messages = activeConversation.messages;
    const lastAssistantIdx = [...messages].reverse().findIndex((m) => m.role === ROLES.ASSISTANT);
    if (lastAssistantIdx === -1) return;

    const assistantMsg = messages[messages.length - 1 - lastAssistantIdx];
    deleteMessage(activeId, assistantMsg.id);

    const lastUserMsg = [...messages].reverse().find((m) => m.role === ROLES.USER);
    if (lastUserMsg) {
      // Remove last user msg too, sendUserMessage will re-add it
      deleteMessage(activeId, lastUserMsg.id);
      await sendUserMessage(lastUserMsg.content, activeId);
    }
  }, [activeConversation, activeId, deleteMessage, sendUserMessage]);

  // ─── Import / Export ────────────────────────────────────────────────────────

  const exportConversations = useCallback(() => conversations, [conversations]);

  const importConversations = useCallback(
    (data) => {
      if (!Array.isArray(data)) {
        toast.error('Invalid import format. Expected a JSON array of conversations.');
        return;
      }
      updateConversations((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const newConvs = data.filter((c) => !existingIds.has(c.id));
        return [...newConvs, ...prev];
      });
      toast.success(`Imported ${data.length} conversation(s).`);
    },
    [updateConversations, toast]
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeId,
        activeConversation,
        isGenerating,
        streamContent,
        setActiveId,
        createConversation,
        deleteConversation,
        renameConversation,
        togglePin,
        toggleFavorite,
        clearAllConversations,
        sendUserMessage,
        stopGenerating,
        regenerateLastResponse,
        deleteMessage,
        exportConversations,
        importConversations,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};
