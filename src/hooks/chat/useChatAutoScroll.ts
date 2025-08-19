import { useRef } from 'react';

// Hook: manages a scrollable container for chat with column-reverse layout
// Use: const { containerRef, scrollToLast } = useChatAutoScroll();
// Attach containerRef to the scrollable messages container and call scrollToLast after sending a message
export const useChatAutoScroll = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  // No useCallback per request; function closes over ref safely
  const scrollToLast = () => {
    const el = containerRef.current;
    if (!el) return;
    // With column-reverse layout, top: 0 corresponds to the visual bottom
    el.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return { containerRef, scrollToLast } as const;
};
