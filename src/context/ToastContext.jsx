import React, { createContext, useContext, useState, useCallback } from 'react';
import { generateId } from '../utils/index.js';
import { TOAST_TYPES } from '../constants/index.js';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = TOAST_TYPES.INFO, duration = 3500) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    setTimeout(() => removeToast(id), duration);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg, dur) => addToast(msg, TOAST_TYPES.SUCCESS, dur),
    error: (msg, dur) => addToast(msg, TOAST_TYPES.ERROR, dur || 5000),
    info: (msg, dur) => addToast(msg, TOAST_TYPES.INFO, dur),
    warning: (msg, dur) => addToast(msg, TOAST_TYPES.WARNING, dur),
  };

  return (
    <ToastContext.Provider value={{ toasts, toast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
