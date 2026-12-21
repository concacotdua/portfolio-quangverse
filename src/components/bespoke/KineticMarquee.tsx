import React, { useEffect, useRef } from 'react';
import { scrollState as sharedScrollState } from '../../hooks/useScrollStory';

export interface KineticMarqueeProps {
  items: string[];
  scrollState?: { velocity: number };
  speed?: number;
  reverse?: boolean;
  className?: string;
}

export const KineticMarquee: React.FC<KineticMarqueeProps> = ({
  items,
  scrollState = sharedScrollState,
  speed = 46,
  reverse = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(false);
  const scrollStateRef = useRef(scrollState);
  scrollStateRef.current = scrollState;

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const abortController = new AbortController();
    let halfWidth = track.scrollWidth / 2;
    let offset = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let inView = false;
    let isHidden = document.visibilityState === 'hidden';

    const resizeObserver = new ResizeObserver(() => {
      halfWidth = track.scrollWidth / 2;
    });
    resizeObserver.observe(track);

    const tick = (now: number) => {
      if (!inView || isHidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (halfWidth > 0) {
        const vel = scrollStateRef.current?.velocity ?? 0;
        const boost = Math.min(4.2, 1 + Math.abs(vel) * 0.06);
        const dir = reverse ? 1 : -1;
        const currentSpeed = hoveredRef.current ? speed * 0.25 : speed * boost;

        offset += dir * currentSpeed * dt;
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset >= 0) offset -= halfWidth;

        const skew = Math.max(-5, Math.min(5, vel * 0.12));
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (inView && !isHidden) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        syncLoop();
      },
      { rootMargin: '80px 0px' }
    );
    intersectionObserver.observe(container);

    document.addEventListener(
      'visibilitychange',
      () => {
        isHidden = document.visibilityState === 'hidden';
        syncLoop();
      },
      { signal: abortController.signal }
    );

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      abortController.abort();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [speed, reverse, items]);

  const repeated = [...items, ...items];

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      className={`relative w-full overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] ${className}`}
    >
      <div
        ref={trackRef}
        className="flex w-max items-center gap-3 will-change-transform"
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/75 px-4 py-2 font-mono text-xs font-medium tracking-wide text-slate-200 backdrop-blur-md transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default KineticMarquee;
