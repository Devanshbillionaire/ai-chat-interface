import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Hook to auto-scroll a container to the bottom,
 * with the ability to detect if user has scrolled up.
 */
export const useAutoScroll = (dependency) => {
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, []);

  // Detect if user has scrolled away from bottom
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const atBottom = scrollHeight - scrollTop - clientHeight < 80;
      setIsAtBottom(atBottom);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-scroll when dependency changes (new message, stream chunk)
  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom('smooth');
    }
  }, [dependency, isAtBottom, scrollToBottom]);

  return { bottomRef, containerRef, isAtBottom, scrollToBottom };
};
