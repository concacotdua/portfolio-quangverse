import { useEffect, useRef } from 'react';

// Use the same viewport trigger for cards and the benchmark. Content remains
// visible without hydration, when focused, or if motion is disabled.
export function useReveal<T extends HTMLElement>(threshold = 0) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
          el.dataset.visible = 'true';
          observer.disconnect();
        }
      },
      { threshold, rootMargin: threshold ? '0px' : '-80px 0px' },
    );
    el.dataset.visible = 'false';
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return ref;
}
