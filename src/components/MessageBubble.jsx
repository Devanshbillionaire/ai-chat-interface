import React, { useState, memo } from 'react';
import Avatar from './Avatar.jsx';
import MarkdownRenderer from './MarkdownRenderer.jsx';
import { copyToClipboard, formatFullTime, countWords, countChars } from '../utils/index.js';
import { useToast } from '../context/ToastContext.jsx';
import { useChat } from '../context/ChatContext.jsx';
import './MessageBubble.css';

const MessageBubble = memo(({ message, conversationId, onRegenerate, isLast }) => {
  const { toast } = useToast();
  const { deleteMessage } = useChat();
  const [copied, setCopied] = useState(false);
  const [showMeta, setShowMeta] = useState(false);

  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await copyToClipboard(message.content);
      setCopied(true);
      toast.success('Message copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy message.');
    }
  };

  const handleDelete = () => {
    if (window.confirm('Delete this message?')) {
      deleteMessage(conversationId, message.id);
    }
  };

  return (
    <div
      className={`message message--${isUser ? 'user' : 'ai'}`}
      style={{ animation: 'fadeIn 0.3s ease' }}
      onMouseEnter={() => setShowMeta(true)}
      onMouseLeave={() => setShowMeta(false)}
    >
      <Avatar role={message.role} />

      <div className="message__body">
        {isUser ? (
          <div className="message__content message__content--user">
            {message.content}
          </div>
        ) : (
          <div className="message__content message__content--ai">
            <MarkdownRenderer content={message.content} />
          </div>
        )}

        {/* Meta / Actions */}
        <div className={`message__actions ${showMeta ? 'message__actions--visible' : ''}`}>
          <span className="message__time">{formatFullTime(message.timestamp)}</span>

          <div className="message__action-btns">
            <button
              className="btn btn-ghost btn-sm message__action-btn"
              onClick={handleCopy}
              title="Copy message"
              aria-label="Copy message"
            >
              {copied ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
              )}
            </button>

            {!isUser && isLast && onRegenerate && (
              <button
                className="btn btn-ghost btn-sm message__action-btn"
                onClick={onRegenerate}
                title="Regenerate response"
                aria-label="Regenerate response"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
                </svg>
              </button>
            )}

            <button
              className="btn btn-ghost btn-sm message__action-btn message__action-btn--danger"
              onClick={handleDelete}
              title="Delete message"
              aria-label="Delete message"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4h6v2" />
              </svg>
            </button>
          </div>

          {/* Word/char count */}
          <span className="message__stats">
            {countWords(message.content)} words · {countChars(message.content)} chars
          </span>
        </div>
      </div>
    </div>
  );
});

MessageBubble.displayName = 'MessageBubble';

export default MessageBubble;
