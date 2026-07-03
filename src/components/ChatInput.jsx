import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useChat } from '../context/ChatContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { countChars, estimateTokens } from '../utils/index.js';
import Spinner from './ui/Spinner.jsx';
import './ChatInput.css';

const ChatInput = () => {
  const { sendUserMessage, isGenerating, stopGenerating, activeId } = useChat();
  const { settings } = useSettings();
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize textarea
  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 240) + 'px';
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  // Focus textarea when conversation changes
  useEffect(() => {
    textareaRef.current?.focus();
  }, [activeId]);

  const handleSubmit = useCallback(async () => {
    if (!value.trim() || isGenerating) return;
    const msg = value.trim();
    setValue('');
    await sendUserMessage(msg);
  }, [value, isGenerating, sendUserMessage]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    // Escape to cancel
    if (e.key === 'Escape' && isGenerating) {
      stopGenerating();
    }
  };

  const charCount = countChars(value);
  const tokenEst = estimateTokens(value);
  const isOverLimit = charCount > 32000;

  return (
    <div className="chat-input-wrap">
      <div className={`chat-input ${isOverLimit ? 'chat-input--over-limit' : ''}`}>
        <textarea
          ref={textareaRef}
          className="chat-input__textarea"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message AI... (Enter to send, Shift+Enter for new line)"
          rows={1}
          disabled={isGenerating && !value}
          aria-label="Message input"
          aria-multiline="true"
        />

        <div className="chat-input__footer">
          <div className="chat-input__meta">
            {value && (
              <span className={`chat-input__count ${isOverLimit ? 'chat-input__count--error' : ''}`}>
                {charCount.toLocaleString()} chars · ~{tokenEst} tokens
              </span>
            )}
          </div>

          <div className="chat-input__actions">
            {isGenerating ? (
              <button
                className="chat-input__stop btn btn-secondary btn-sm"
                onClick={stopGenerating}
                aria-label="Stop generating"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                </svg>
                Stop
              </button>
            ) : (
              <button
                className={`chat-input__send btn btn-primary btn-icon ${!value.trim() ? 'chat-input__send--disabled' : ''}`}
                onClick={handleSubmit}
                disabled={!value.trim() || isOverLimit}
                aria-label="Send message"
                title="Send (Enter)"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="chat-input__hint">
        {!settings.apiKey ? (
          <span className="chat-input__hint--warn">
            ⚠️ No API key configured. Open Settings to add your key.
          </span>
        ) : (
          <span>
            <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line · <kbd>Esc</kbd> to stop
          </span>
        )}
      </p>
    </div>
  );
};

export default ChatInput;
