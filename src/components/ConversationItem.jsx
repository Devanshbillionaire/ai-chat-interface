import React, { useState, useRef, useEffect, memo } from 'react';
import { useChat } from '../context/ChatContext.jsx';
import { formatTimestamp, truncate } from '../utils/index.js';
import './ConversationItem.css';

const ConversationItem = memo(({ conversation, onSelectClose }) => {
  const { activeId, setActiveId, deleteConversation, renameConversation, togglePin, toggleFavorite } = useChat();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(conversation.title);
  const [showMenu, setShowMenu] = useState(false);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const isActive = activeId === conversation.id;

  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleRename = () => {
    const title = editTitle.trim();
    if (title && title !== conversation.title) {
      renameConversation(conversation.id, title);
    } else {
      setEditTitle(conversation.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleRename();
    if (e.key === 'Escape') { setEditTitle(conversation.title); setIsEditing(false); }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${conversation.title}"?`)) {
      deleteConversation(conversation.id);
    }
    setShowMenu(false);
  };

  const lastMsg = conversation.messages[conversation.messages.length - 1];

  return (
    <div
      className={`conv-item ${isActive ? 'conv-item--active' : ''} ${conversation.pinned ? 'conv-item--pinned' : ''}`}
      onClick={() => !isEditing && setActiveId(conversation.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={`Open conversation: ${conversation.title}`}
      onKeyDown={(e) => e.key === 'Enter' && setActiveId(conversation.id)}
    >
      {/* Pin / Favorite indicators */}
      <div className="conv-item__indicators">
        {conversation.pinned && (
          <span className="conv-item__badge conv-item__badge--pin" title="Pinned">📌</span>
        )}
        {conversation.favorite && (
          <span className="conv-item__badge conv-item__badge--fav" title="Favorite">⭐</span>
        )}
      </div>

      <div className="conv-item__content">
        {isEditing ? (
          <input
            ref={inputRef}
            className="conv-item__rename-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            maxLength={80}
            aria-label="Rename conversation"
          />
        ) : (
          <span className="conv-item__title">{truncate(conversation.title, 36)}</span>
        )}

        {lastMsg && !isEditing && (
          <span className="conv-item__preview">
            {truncate(lastMsg.content, 40)}
          </span>
        )}
      </div>

      <div className="conv-item__meta">
        <span className="conv-item__time">{formatTimestamp(conversation.updatedAt)}</span>

        {/* Context menu */}
        <div className="conv-item__menu-wrap" ref={menuRef}>
          <button
            className="conv-item__menu-btn btn btn-ghost btn-icon btn-sm"
            onClick={(e) => { e.stopPropagation(); setShowMenu((p) => !p); }}
            aria-label="More options"
            aria-haspopup="true"
            aria-expanded={showMenu}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
            </svg>
          </button>

          {showMenu && (
            <div className="conv-item__dropdown" role="menu">
              <button className="conv-item__menu-item" onClick={(e) => { e.stopPropagation(); setIsEditing(true); setShowMenu(false); }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Rename
              </button>
              <button className="conv-item__menu-item" onClick={(e) => { e.stopPropagation(); togglePin(conversation.id); setShowMenu(false); }}>
                {conversation.pinned ? (
                  <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Unpin</>
                ) : (
                  <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg> Pin</>
                )}
              </button>
              <button className="conv-item__menu-item" onClick={(e) => { e.stopPropagation(); toggleFavorite(conversation.id); setShowMenu(false); }}>
                {conversation.favorite ? '★ Unfavorite' : '☆ Favorite'}
              </button>
              <div className="conv-item__menu-divider" />
              <button className="conv-item__menu-item conv-item__menu-item--danger" onClick={handleDelete}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

ConversationItem.displayName = 'ConversationItem';
export default ConversationItem;
