import { useState, useCallback } from 'react';
import { saveToStorage, loadFromStorage } from '../utils/index.js';

/**
 * Hook to manage a localStorage key with React state
 */
export const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => loadFromStorage(key, initialValue));

  const set = useCallback(
    (newValue) => {
      const val = typeof newValue === 'function' ? newValue(value) : newValue;
      setValue(val);
      saveToStorage(key, val);
    },
    [key, value]
  );

  const remove = useCallback(() => {
    setValue(initialValue);
    localStorage.removeItem(key);
  }, [key, initialValue]);

  return [value, set, remove];
};
