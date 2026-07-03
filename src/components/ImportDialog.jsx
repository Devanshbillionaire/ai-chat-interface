import React, { useState, useRef } from 'react';
import Modal from './ui/Modal.jsx';
import { useChat } from '../context/ChatContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatTimestamp } from '../utils/index.js';
import './ImportDialog.css';

const ImportDialog = ({ isOpen, onClose }) => {
  const { importConversations } = useChat();
  const { toast } = useToast();
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.name.endsWith('.json')) {
      setError('Please select a valid .json file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!Array.isArray(data)) throw new Error('Expected an array of conversations.');
        setParsed(data);
        setError('');
      } catch (err) {
        setError(`Invalid file: ${err.message}`);
        setParsed(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleImport = () => {
    if (!parsed) return;
    importConversations(parsed);
    onClose();
    setParsed(null);
  };

  const handleClose = () => {
    setParsed(null);
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Import Conversations" size="md">
      <div className="import-dialog">
        {!parsed ? (
          <>
            <p className="import-dialog__desc">
              Import a JSON file previously exported from AI Chat. Existing conversations with the same ID will not be duplicated.
            </p>

            <div
              className={`import-dialog__dropzone ${isDragging ? 'import-dialog__dropzone--active' : ''}`}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              aria-label="Drop JSON file here or click to browse"
              onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              <p className="import-dialog__drop-text">
                Drop your <code>.json</code> file here, or <span className="import-dialog__browse">browse</span>
              </p>
              <input
                ref={inputRef}
                type="file"
                accept=".json"
                style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </div>

            {error && (
              <p className="import-dialog__error">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </p>
            )}
          </>
        ) : (
          <>
            <div className="import-dialog__preview-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <p>Found <strong>{parsed.length}</strong> conversation(s) ready to import.</p>
            </div>

            <div className="import-dialog__list">
              {parsed.slice(0, 8).map((c, idx) => (
                <div key={c.id || idx} className="import-dialog__item">
                  <span className="import-dialog__item-title">{c.title || 'Untitled'}</span>
                  <span className="import-dialog__item-meta">
                    {(c.messages || []).length} messages · {c.updatedAt ? formatTimestamp(c.updatedAt) : '—'}
                  </span>
                </div>
              ))}
              {parsed.length > 8 && (
                <p className="import-dialog__more">…and {parsed.length - 8} more</p>
              )}
            </div>

            <button className="btn btn-ghost btn-sm import-dialog__reselect" onClick={() => setParsed(null)}>
              Choose a different file
            </button>
          </>
        )}

        <div className="import-dialog__footer">
          <button className="btn btn-secondary btn-sm" onClick={handleClose}>Cancel</button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleImport}
            disabled={!parsed}
          >
            Import {parsed ? `(${parsed.length})` : ''}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ImportDialog;
