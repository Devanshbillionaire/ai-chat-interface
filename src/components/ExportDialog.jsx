import React, { useState } from 'react';
import Modal from './ui/Modal.jsx';
import { useChat } from '../context/ChatContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { exportAsJson, formatTimestamp } from '../utils/index.js';
import './ExportDialog.css';

const ExportDialog = ({ isOpen, onClose }) => {
  const { conversations } = useChat();
  const { toast } = useToast();
  const [selected, setSelected] = useState('all');

  const toggleSelect = (id) => {
    setSelected((prev) => {
      if (prev === 'all') {
        // Switch to manual: deselect everything except this
        return conversations.filter((c) => c.id !== id).map((c) => c.id);
      }
      if (Array.isArray(prev)) {
        return prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      }
      return prev;
    });
  };

  const isChecked = (id) => {
    if (selected === 'all') return true;
    if (Array.isArray(selected)) return !selected.includes(id);
    return false;
  };

  const handleExport = () => {
    let toExport;
    if (selected === 'all') {
      toExport = conversations;
    } else {
      const excludeSet = new Set(Array.isArray(selected) ? selected : []);
      toExport = conversations.filter((c) => !excludeSet.has(c.id));
    }
    if (toExport.length === 0) {
      toast.warning('No conversations selected to export.');
      return;
    }
    exportAsJson(toExport, `ai-chat-export-${Date.now()}.json`);
    toast.success(`Exported ${toExport.length} conversation(s).`);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Conversations" size="md">
      <div className="export-dialog">
        <p className="export-dialog__desc">
          Select which conversations to export as a JSON file. You can import it later.
        </p>

        <div className="export-dialog__controls">
          <button className="btn btn-ghost btn-sm" onClick={() => setSelected('all')}>Select all</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelected(conversations.map((c) => c.id))}>Deselect all</button>
        </div>

        <div className="export-dialog__list">
          {conversations.length === 0 && (
            <p className="export-dialog__empty">No conversations to export.</p>
          )}
          {conversations.map((c) => (
            <label key={c.id} className="export-dialog__item">
              <input
                type="checkbox"
                checked={isChecked(c.id)}
                onChange={() => toggleSelect(c.id)}
                aria-label={`Export: ${c.title}`}
              />
              <div className="export-dialog__item-info">
                <span className="export-dialog__item-title">{c.title}</span>
                <span className="export-dialog__item-meta">
                  {c.messages.length} messages · {formatTimestamp(c.updatedAt)}
                </span>
              </div>
            </label>
          ))}
        </div>

        <div className="export-dialog__footer">
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleExport}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Export JSON
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ExportDialog;
