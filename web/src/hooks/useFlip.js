import { useLayoutEffect, useRef } from 'react';

/**
 * Lightweight FLIP animation hook for smooth leaderboard rank transitions.
 * Animates only `transform` (GPU-composited, 60fps safe).
 */
export function useFlipList(deps) {
  const containerRef = useRef(null);
  const prevBoxes = useRef(new Map());

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const items = container.querySelectorAll('[data-flip-id]');
    const nextBoxes = new Map();

    items.forEach((el) => {
      const id = el.getAttribute('data-flip-id');
      const rect = el.getBoundingClientRect();
      nextBoxes.set(id, rect);

      if (prefersReduced) return;

      const prev = prevBoxes.current.get(id);
      if (prev) {
        const dx = prev.left - rect.left;
        const dy = prev.top - rect.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          el.style.transition = 'none';
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              el.style.transition = 'transform 500ms cubic-bezier(0.2, 0.7, 0.2, 1)';
              el.style.transform = 'translate3d(0, 0, 0)';
            });
          });
        }
      }
    });

    prevBoxes.current = nextBoxes;
  }, deps);

  return containerRef;
}
