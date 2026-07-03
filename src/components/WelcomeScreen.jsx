import React from 'react';
import { SUGGESTED_PROMPTS } from '../constants/index.js';
import { useChat } from '../context/ChatContext.jsx';
import './WelcomeScreen.css';

const WelcomeScreen = () => {
  const { sendUserMessage } = useChat();

  return (
    <div className="welcome">
      <div className="welcome__hero">
        <div className="welcome__logo">
          <svg viewBox="0 0 40 40" width="40" height="40" fill="none">
            <defs>
              <linearGradient id="wg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c6ff7"/>
                <stop offset="100%" stopColor="#06b6d4"/>
              </linearGradient>
            </defs>
            <rect width="40" height="40" rx="12" fill="url(#wg)"/>
            <path d="M10 12h20M10 20h14M10 28h17" stroke="white" strokeWidth="3" strokeLinecap="round"/>
          </svg>
        </div>
        <h1 className="welcome__title">How can I help you today?</h1>
        <p className="welcome__subtitle">
          Start a conversation, ask a question, or choose a prompt below to get started.
        </p>
      </div>

      <div className="welcome__prompts">
        {SUGGESTED_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            className="welcome__prompt-card"
            onClick={() => sendUserMessage(item.prompt)}
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            <span className="welcome__prompt-icon">{item.icon}</span>
            <div>
              <p className="welcome__prompt-title">{item.title}</p>
              <p className="welcome__prompt-preview">{item.prompt.slice(0, 56)}…</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default WelcomeScreen;
