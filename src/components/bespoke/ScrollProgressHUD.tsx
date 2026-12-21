import { requestFrame, cancelFrame } from '../../hooks/frame';
import React, { useEffect, useRef } from 'react';
import {
  STORY_CHAPTERS,
  scrollState as sharedScrollState,
  scrollToChapter,
} from '../../hooks/useScrollStory';

export interface StoryChapterItem {
  id: string;
  num: string;
  label: string;
}

export interface ScrollProgressHUDProps {
  activeChapter?: number;
  progress?: number;
  scrollState?: { progress: number; velocity: number; chapter: number };
  chapters?: StoryChapterItem[];
  lang?: 'vi' | 'en';
  onJump?: (index: number, id: string) => void;
  onSelectChapter?: (index: number) => void;
  className?: string;
}

export const ScrollProgressHUD: React.FC<ScrollProgressHUDProps> = ({
  activeChapter = 0,
  progress,
  scrollState = sharedScrollState,
  chapters,
  lang = 'en',
  onJump,
  onSelectChapter,
  className = '',
}) => {
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);

  const items: StoryChapterItem[] =
    chapters ??
    STORY_CHAPTERS.map((ch) => ({
      id: ch.id,
      num: ch.code,
      label: ch.label[lang],
    }));
  const safeChapter = Math.max(0, Math.min(items.length - 1, activeChapter));
  const current = items[safeChapter];

  useEffect(() => {
    if (!scrollState && typeof progress === 'number') {
      const clamped = Math.max(0, Math.min(1, progress));
      if (barRef.current) barRef.current.style.transform = `scaleY(${clamped})`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(clamped * 100)}%`;
      return;
    }

    const abortController = new AbortController();
    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let isHidden = document.visibilityState === 'hidden';
    let rafId = 0;

    const onResize = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    window.addEventListener('resize', onResize, {
      passive: true,
      signal: abortController.signal,
    });

    let prior = -1;
    const tick = () => {
      if (isHidden) {
        rafId = 0;
        return;
      }
      const p = scrollState
        ? Math.max(0, Math.min(1, scrollState.progress))
        : Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll));
      if (prior === p) {
        rafId = requestFrame(tick);
        return;
      }
      prior = p;
      if (barRef.current) {
        barRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(p * 100)}%`;
      }
      rafId = requestFrame(tick);
    };

    document.addEventListener(
      'visibilitychange',
      () => {
        isHidden = document.visibilityState === 'hidden';
        if (isHidden && rafId) {
          cancelFrame(rafId);
          rafId = 0;
        } else if (!isHidden && !rafId) {
          rafId = requestFrame(tick);
        }
      },
      { signal: abortController.signal },
    );

    if (!isHidden) {
      rafId = requestFrame(tick);
    }
    return () => {
      if (rafId) cancelFrame(rafId);
      abortController.abort();
    };
  }, [scrollState, progress]);

  const handleJump = (idx: number, id: string) => {
    if (onSelectChapter) {
      onSelectChapter(idx);
      return;
    }
    if (onJump) {
      onJump(idx, id);
      return;
    }
    scrollToChapter(idx);
  };

  return (
    <aside
      aria-label="Story navigation"
      className={`fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 min-[1610px]:flex ${className}`}
    >
      <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-3.5 backdrop-blur-xl shadow-2xl">
        <div className="mb-3 flex items-center justify-between gap-3 border-b border-white/10 pb-2 font-mono text-[10px] tracking-widest text-slate-400">
          <span className="text-sky-400">
            {current.num} / {current.label}
          </span>
          <span ref={pctRef} className="text-emerald-300">
            0%
          </span>
        </div>

        <div className="flex items-stretch gap-3">
          {/* Chapter links */}
          <nav className="flex flex-col gap-1.5">
            {items.map((item, idx) => {
              const active = idx === safeChapter;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJump(idx, item.id)}
                  data-cursor="hover"
                  className={`group flex items-center justify-end gap-2 rounded-md px-2 py-1 text-right font-mono text-[11px] transition-all ${
                    active
                      ? 'bg-sky-400/15 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <span className="tracking-wider">{item.label}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-all ${
                      active
                        ? 'scale-125 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                        : 'bg-slate-600 group-hover:bg-sky-400'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Vertical progress rail */}
          <div className="relative w-1 overflow-hidden rounded-full bg-white/10">
            <div
              ref={barRef}
              className="h-full w-full origin-top rounded-full bg-gradient-to-b from-sky-400 via-cyan-400 to-emerald-400"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
};

export default ScrollProgressHUD;
