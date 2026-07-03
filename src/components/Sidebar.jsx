import React, { useState, useMemo, useCallback } from 'react';
import { useChat } from '../context/ChatContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ConversationItem from './ConversationItem.jsx';
import SearchBar from './SearchBar.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import ExportDialog from './ExportDialog.jsx';
import ImportDialog from './ImportDialog.jsx';
import { groupConversationsByDate } from '../utils/index.js';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose, onOpenSettings }) => {
  const {
    conversations,
    createConversation,
    clearAllConversations,
  } = useChat();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showImport, setShowImport] = useState(false);

  /* ── Filter + group ─────────────────────────────────────────────────── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, search]);

  const pinned    = useMemo(() => filtered.filter((c) => c.pinned), [filtered]);
  const favorites = useMemo(() => filtered.filter((c) => c.favorite && !c.pinned), [filtered]);
  const rest      = useMemo(() => filtered.filter((c) => !c.pinned && !c.favorite), [filtered]);
  const groups    = useMemo(() => groupConversationsByDate(rest), [rest]);

  /* ── Actions ────────────────────────────────────────────────────────── */
  const handleNew = () => {
    createConversation();
    if (window.innerWidth < 768) onClose?.();
  };

  const handleClearAll = () => {
    if (window.confirm('Delete ALL conversations? This cannot be undone.')) {
      clearAllConversations();
      toast.success('All conversations cleared.');
    }
  };

  /* ── Render a dated group ───────────────────────────────────────────── */
  const renderGroup = (title, items) => {
    if (!items.length) return null;
    return (
      <div key={title} className="sidebar__group">
        <p className="sidebar__group-label">{title}</p>
        {items.map((c) => (
          <ConversationItem key={c.id} conversation={c} onSelectClose={onClose} />
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="sidebar__overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Conversations sidebar">

        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <defs>
                <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7c6ff7"/>
                  <stop offset="100%" stopColor="#06b6d4"/>
                </linearGradient>
              </defs>
              <rect width="24" height="24" rx="6" fill="url(#sg)"/>
              <path d="M6 8h12M6 12h8M6 16h10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span className="sidebar__logo-text">AI Chat</span>
          </div>

          <div className="sidebar__header-actions">
            <button
              className="btn btn-ghost btn-icon btn-sm"
              onClick={() => setShowSearch((p) => !p)}
              aria-label="Search conversations"
              title="Search"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            <button
              className="btn btn-ghost btn-icon btn-sm sidebar__close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ── New Chat ────────────────────────────────────────────────── */}
        <div className="sidebar__new">
          <button
            className="btn btn-primary sidebar__new-btn"
            onClick={handleNew}
            aria-label="New chat (Ctrl+Shift+O)"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New Chat
          </button>
        </div>

        {/* ── Search ─────────────────────────────────────────────────── */}
        {showSearch && (
          <div className="sidebar__search">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClose={() => { setShowSearch(false); setSearch(''); }}
            />
          </div>
        )}

        {/* ── Conversations ───────────────────────────────────────────── */}
        <div className="sidebar__conversations" role="list" aria-label="Conversation list">
          {filtered.length === 0 && (
            <div className="sidebar__empty">
              {search
                ? <p>No results for "<strong>{search}</strong>"</p>
                : <p>No conversations yet.<br />Start a new chat to begin.</p>
              }
            </div>
          )}

          {pinned.length > 0    && renderGroup('📌 Pinned', pinned)}
          {favorites.length > 0 && renderGroup('⭐ Favorites', favorites)}

          {Object.entries(groups).map(([label, items]) =>
            renderGroup(label, items)
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────────────────── */}
        <div className="sidebar__footer">
          <ThemeToggle />

          <div className="sidebar__footer-actions">
            <button
              className="btn btn-ghost btn-sm sidebar__footer-btn"
              onClick={() => setShowExport(true)}
              title="Export conversations"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              Export
            </button>
            <button
              className="btn btn-ghost btn-sm sidebar__footer-btn"
              onClick={() => setShowImport(true)}
              title="Import conversations"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              Import
            </button>
          </div>

          <div className="sidebar__footer-row">
            <button
              className="btn btn-ghost btn-sm sidebar__footer-btn"
              onClick={onOpenSettings}
              title="Settings (Ctrl+,)"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
              </svg>
              Settings
            </button>

            {conversations.length > 0 && (
              <button
                className="btn btn-ghost btn-sm sidebar__footer-btn sidebar__footer-btn--danger"
                onClick={handleClearAll}
                title="Clear all conversations"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14H6L5 6"/>
                  <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
                </svg>
                Clear all
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ── Dialogs ─────────────────────────────────────────────────── */}
      <ExportDialog isOpen={showExport} onClose={() => setShowExport(false)} />
      <ImportDialog isOpen={showImport} onClose={() => setShowImport(false)} />
    </>
  );
};

export default Sidebar;
