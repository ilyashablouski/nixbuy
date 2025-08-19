import { useEffect, useRef } from 'react';

export const useChatAutoScroll = (dependency: unknown) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    // With column-reverse layout, top: 0 corresponds to the visual bottom
    element.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dependency]);

  return containerRef;
};
