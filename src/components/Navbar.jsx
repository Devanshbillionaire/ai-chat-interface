import React from 'react';
import { useChat } from '../context/ChatContext.jsx';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import ThemeToggle from './ThemeToggle.jsx';
import './Navbar.css';

const Navbar = ({ onToggleSidebar, onOpenSettings }) => {
  const { activeConversation, isGenerating } = useChat();
  const isOnline = useOnlineStatus();

  return (
    <header className="navbar" role="banner">
      <div className="navbar__left">
        <button
          className="navbar__sidebar-btn btn btn-ghost btn-icon"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="Toggle sidebar (Ctrl+B)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        {activeConversation && (
          <div className="navbar__title-wrap">
            <h1 className="navbar__title">{activeConversation.title}</h1>
            {isGenerating && (
              <span className="navbar__generating">
                <span className="navbar__generating-dot" />
                Generating…
              </span>
            )}
          </div>
        )}

        {!activeConversation && (
          <span className="navbar__brand">AI Chat</span>
        )}
      </div>

      <div className="navbar__right">
        {/* Connection status */}
        <div className={`navbar__status ${isOnline ? 'navbar__status--online' : 'navbar__status--offline'}`} title={isOnline ? 'Online' : 'Offline — check your connection'}>
          <span className="navbar__status-dot" />
          <span className="navbar__status-label">{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        <ThemeToggle compact />

        <button
          className="btn btn-ghost btn-icon"
          onClick={onOpenSettings}
          aria-label="Open settings"
          title="Settings"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
