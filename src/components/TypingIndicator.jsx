import React, { memo } from 'react';
import Avatar from './Avatar.jsx';
import MarkdownRenderer from './MarkdownRenderer.jsx';
import './TypingIndicator.css';

/**
 * Shows either:
 *  - animated dots (waiting for first chunk)
 *  - live streaming content with blinking cursor
 */
const TypingIndicator = memo(({ streamContent = '' }) => {
  const hasContent = streamContent.length > 0;

  return (
    <div className="message message--ai typing-message" style={{ animation: 'fadeIn 0.25s ease' }}>
      <Avatar role="assistant" />
      <div className="message__body">
        {hasContent ? (
          <div className="message__content message__content--ai typing-stream-wrap">
            <MarkdownRenderer content={streamContent} />
            <span className="cursor-blink" aria-hidden="true">▋</span>
          </div>
        ) : (
          <div className="typing-indicator" aria-label="AI is thinking" role="status">
            <span className="typing-dot" style={{ animationDelay: '0ms' }} />
            <span className="typing-dot" style={{ animationDelay: '160ms' }} />
            <span className="typing-dot" style={{ animationDelay: '320ms' }} />
          </div>
        )}
      </div>
    </div>
  );
});

TypingIndicator.displayName = 'TypingIndicator';
export default TypingIndicator;
