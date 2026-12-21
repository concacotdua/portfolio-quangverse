import { requestFrame, cancelFrame } from '../../hooks/frame';
import React, { useEffect, useRef, useState } from 'react';

export interface CustomCursorProps {
  className?: string;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="hover"]';

export const CustomCursor: React.FC<CustomCursorProps> = ({ className = '' }) => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const abortController = new AbortController();
    const { signal } = abortController;

    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let visible = false;
    let hovering = false;
    let pressed = false;
    let rafId = 0;
    let isHidden = document.visibilityState === 'hidden';

    const startLoop = () => {
      if (!rafId && !isHidden) {
        rafId = requestFrame(render);
      }
    };

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      visible = true;
      const target = e.target as HTMLElement | null;
      hovering = Boolean(target && target.closest(INTERACTIVE_SELECTOR));
      startLoop();
    };

    const onDown = () => {
      pressed = true;
      startLoop();
    };
    const onUp = () => {
      pressed = false;
      startLoop();
    };
    const onLeave = () => {
      visible = false;
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (rafId) {
        cancelFrame(rafId);
        rafId = 0;
      }
    };
    const onVisibility = () => {
      isHidden = document.visibilityState === 'hidden';
      if (isHidden && rafId) {
        cancelFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true, signal });
    window.addEventListener('pointerdown', onDown, { passive: true, signal });
    window.addEventListener('pointerup', onUp, { passive: true, signal });
    document.addEventListener('mouseleave', onLeave, { signal });
    document.addEventListener('visibilitychange', onVisibility, { signal });

    const render = () => {
      if (isHidden || !visible) {
        rafId = 0;
        return;
      }
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${pressed ? 0.7 : 1})`;
      }
      if (ringRef.current) {
        const scale = pressed ? 0.85 : hovering ? 1.65 : 1;
        ringRef.current.style.opacity = hovering ? '0.9' : '0.55';
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        ringRef.current.style.borderColor = hovering
          ? 'rgba(52, 211, 153, 0.85)'
          : 'rgba(56, 189, 248, 0.6)';
        ringRef.current.style.backgroundColor = hovering
          ? 'rgba(56, 189, 248, 0.08)'
          : 'transparent';
      }

      rafId = Math.hypot(ring.x - pos.x, ring.y - pos.y) > 0.1 ? requestFrame(render) : 0;
    };

    return () => {
      if (rafId) cancelFrame(rafId);
      abortController.abort();
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-50 ${className}`}>
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-9 w-9 rounded-full border border-sky-400/60 transition-[border-color,background-color] duration-150 will-change-transform"
        style={{ opacity: 0 }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.9)] will-change-transform"
        style={{ opacity: 0 }}
      />
    </div>
  );
};

export default CustomCursor;
