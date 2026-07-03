import React, { memo } from 'react';
import { useChat } from '../context/ChatContext.jsx';
import MessageBubble from './MessageBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import WelcomeScreen from './WelcomeScreen.jsx';
import ChatInput from './ChatInput.jsx';
import { useAutoScroll } from '../hooks/useAutoScroll.js';
import './ChatWindow.css';

const ChatWindow = memo(() => {
  const {
    activeConversation,
    isGenerating,
    streamContent,
    regenerateLastResponse,
  } = useChat();

  const messages = activeConversation?.messages || [];

  const { bottomRef, containerRef, isAtBottom, scrollToBottom } = useAutoScroll(
    `${messages.length}-${streamContent.length}`
  );

  const showWelcome = messages.length === 0 && !isGenerating;

  return (
    <div className="chat-window">
      {/* ── Message list ──────────────────────────────────────────────── */}
      <div
        className="chat-window__messages"
        ref={containerRef}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {showWelcome ? (
          <WelcomeScreen />
        ) : (
          <>
            <div className="chat-window__spacer" />
            {messages.map((msg, idx) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                conversationId={activeConversation.id}
                isLast={idx === messages.length - 1}
                onRegenerate={
                  idx === messages.length - 1 ? regenerateLastResponse : undefined
                }
              />
            ))}

            {/* Streaming / typing indicator */}
            {isGenerating && <TypingIndicator streamContent={streamContent} />}

            <div ref={bottomRef} aria-hidden="true" style={{ height: 1 }} />
          </>
        )}
      </div>

      {/* ── Scroll-to-bottom FAB ──────────────────────────────────────── */}
      {!isAtBottom && messages.length > 0 && (
        <button
          className="chat-window__scroll-btn"
          onClick={() => scrollToBottom('smooth')}
          aria-label="Scroll to latest message"
          title="Jump to bottom"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
          Latest
        </button>
      )}

      {/* ── Input area ────────────────────────────────────────────────── */}
      <ChatInput />
    </div>
  );
});

ChatWindow.displayName = 'ChatWindow';
export default ChatWindow;
