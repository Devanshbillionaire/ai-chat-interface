import React, { useState } from 'react';
import Modal from './ui/Modal.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { testConnection } from '../services/api.js';
import { MODELS } from '../constants/index.js';
import Spinner from './ui/Spinner.jsx';
import './SettingsModal.css';

const SettingsModal = ({ isOpen, onClose }) => {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { toast } = useToast();
  const [form, setForm] = useState({ ...settings });
  const [isTesting, setIsTesting] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleSave = () => {
    updateSettings(form);
    toast.success('Settings saved!');
    onClose();
  };

  const handleReset = () => {
    if (window.confirm('Reset all settings to defaults?')) {
      resetSettings();
      setForm({ ...settings });
      toast.info('Settings reset to defaults.');
    }
  };

  const handleTestConnection = async () => {
    if (!form.apiUrl || !form.apiKey) {
      toast.error('Please fill in API URL and API Key before testing.');
      return;
    }
    setIsTesting(true);
    try {
      await testConnection({ apiUrl: form.apiUrl, apiKey: form.apiKey, model: form.model });
      toast.success('Connection successful! API is working.');
    } catch (err) {
      toast.error(`Connection failed: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings" size="md">
      <div className="settings">

        {/* ── API Configuration ──────────────────────────────────────── */}
        <section className="settings__section">
          <h3 className="settings__section-title">API Configuration</h3>

          <div className="form-group">
            <label className="label" htmlFor="api-url">API Endpoint URL</label>
            <input
              id="api-url"
              className="input input-sm"
              type="url"
              value={form.apiUrl}
              onChange={(e) => set('apiUrl', e.target.value)}
              placeholder="https://api.openai.com/v1/chat/completions"
            />
            <p className="settings__hint">Compatible with OpenAI API format.</p>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="api-key">API Key</label>
            <div className="settings__key-wrap">
              <input
                id="api-key"
                className="input input-sm"
                type={showKey ? 'text' : 'password'}
                value={form.apiKey}
                onChange={(e) => set('apiKey', e.target.value)}
                placeholder="sk-..."
                autoComplete="off"
              />
              <button
                className="settings__key-toggle btn btn-ghost btn-icon btn-sm"
                onClick={() => setShowKey((p) => !p)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                type="button"
              >
                {showKey ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
            <p className="settings__hint">Your key is stored locally and never sent anywhere except your API endpoint.</p>
          </div>

          <div className="form-group">
            <label className="label" htmlFor="model">Model</label>
            <select id="model" className="input input-sm" value={form.model} onChange={(e) => set('model', e.target.value)}>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>{m.provider} — {m.name}</option>
              ))}
              <option value={form.model}>Custom: {form.model}</option>
            </select>
          </div>

          <button
            className="btn btn-secondary btn-sm settings__test-btn"
            onClick={handleTestConnection}
            disabled={isTesting}
          >
            {isTesting ? <><Spinner size="sm" /> Testing…</> : 'Test Connection'}
          </button>
        </section>

        <hr className="divider" />

        {/* ── Model Parameters ───────────────────────────────────────── */}
        <section className="settings__section">
          <h3 className="settings__section-title">Model Parameters</h3>

          <div className="form-group">
            <div className="settings__slider-header">
              <label className="label" htmlFor="temperature">Temperature</label>
              <span className="settings__slider-val">{form.temperature.toFixed(1)}</span>
            </div>
            <input
              id="temperature"
              type="range"
              className="slider"
              min="0" max="2" step="0.1"
              value={form.temperature}
              onChange={(e) => set('temperature', parseFloat(e.target.value))}
              aria-label="Temperature"
            />
            <p className="settings__hint">Higher = more creative. Lower = more focused. (0–2)</p>
          </div>

          <div className="form-group">
            <div className="settings__slider-header">
              <label className="label" htmlFor="max-tokens">Max Tokens</label>
              <span className="settings__slider-val">{form.maxTokens.toLocaleString()}</span>
            </div>
            <input
              id="max-tokens"
              type="range"
              className="slider"
              min="256" max="8192" step="256"
              value={form.maxTokens}
              onChange={(e) => set('maxTokens', parseInt(e.target.value))}
              aria-label="Max tokens"
            />
            <p className="settings__hint">Maximum response length in tokens. (256–8192)</p>
          </div>

          <div className="form-group">
            <div className="settings__slider-header">
              <label className="label" htmlFor="top-p">Top P</label>
              <span className="settings__slider-val">{form.topP.toFixed(2)}</span>
            </div>
            <input
              id="top-p"
              type="range"
              className="slider"
              min="0" max="1" step="0.05"
              value={form.topP}
              onChange={(e) => set('topP', parseFloat(e.target.value))}
              aria-label="Top P"
            />
            <p className="settings__hint">Nucleus sampling threshold. (0–1)</p>
          </div>
        </section>

        <hr className="divider" />

        {/* ── System Prompt ──────────────────────────────────────────── */}
        <section className="settings__section">
          <h3 className="settings__section-title">System Prompt</h3>
          <div className="form-group">
            <textarea
              className="input settings__system-prompt"
              value={form.systemPrompt}
              onChange={(e) => set('systemPrompt', e.target.value)}
              rows={4}
              placeholder="You are a helpful AI assistant…"
              aria-label="System prompt"
            />
            <p className="settings__hint">Instructions given to the AI before every conversation.</p>
          </div>
        </section>

        <hr className="divider" />

        {/* ── Behaviour ──────────────────────────────────────────────── */}
        <section className="settings__section">
          <h3 className="settings__section-title">Behaviour</h3>
          <div className="settings__toggle-row">
            <div>
              <p className="settings__toggle-label">Streaming responses</p>
              <p className="settings__hint">Show response as it's generated (requires streaming support).</p>
            </div>
            <label className="toggle" aria-label="Enable streaming">
              <input
                type="checkbox"
                checked={form.streamingEnabled}
                onChange={(e) => set('streamingEnabled', e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </section>

        {/* ── Footer Buttons ─────────────────────────────────────────── */}
        <div className="settings__footer">
          <button className="btn btn-ghost btn-sm" onClick={handleReset}>
            Reset to defaults
          </button>
          <div className="settings__footer-right">
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={handleSave}>Save settings</button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SettingsModal;
