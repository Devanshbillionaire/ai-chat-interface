import React, { createContext, useContext, useState, useCallback } from 'react';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../constants/index.js';
import { loadFromStorage, saveToStorage } from '../utils/index.js';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...saved };
  });

  const updateSettings = useCallback((updates) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      saveToStorage(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    saveToStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
