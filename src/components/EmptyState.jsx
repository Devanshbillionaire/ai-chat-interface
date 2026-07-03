import React from 'react';
import { useChat } from '../context/ChatContext.jsx';
import './EmptyState.css';

const EmptyState = () => {
  const { createConversation } = useChat();

  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <svg viewBox="0 0 48 48" width="48" height="48" fill="none">
          <defs>
            <linearGradient id="eg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c6ff7"/>
              <stop offset="100%" stopColor="#06b6d4"/>
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="14" fill="url(#eg)" opacity="0.15"/>
          <path d="M14 16h20M14 24h14M14 32h17" stroke="url(#eg)" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      </div>
      <h2 className="empty-state__title">No conversation selected</h2>
      <p className="empty-state__desc">
        Choose a conversation from the sidebar or start a new one.
      </p>
      <button className="btn btn-primary empty-state__btn" onClick={createConversation}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        New Chat
      </button>
    </div>
  );
};

export default EmptyState;
