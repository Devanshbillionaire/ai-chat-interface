import { useEffect } from 'react';

/**
 * Hook to handle global keyboard shortcuts
 */
export const useKeyboard = (shortcuts) => {
  useEffect(() => {
    const handler = (e) => {
      for (const { key, ctrl, shift, alt, meta, callback } of shortcuts) {
        const keyMatch = e.key === key || e.code === key;
        const ctrlMatch = ctrl ? e.ctrlKey || e.metaKey : !e.ctrlKey && !e.metaKey;
        const shiftMatch = shift ? e.shiftKey : !e.shiftKey;
        const altMatch = alt ? e.altKey : !e.altKey;

        if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
          e.preventDefault();
          callback(e);
          break;
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts]);
};
