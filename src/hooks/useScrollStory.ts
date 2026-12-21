import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { setScrollClock } from './frame';
export interface ScrollStoryState {
  y: number;
  /** Normalized scroll progress 0..1 */
  progress: number;
  /** Current scroll velocity (px/frame-ish, signed) */
  velocity: number;
  /** Active story chapter index 0..4 */
  chapter: number;
}

export interface StoryChapterMeta {
  id: string;
  code: string;
  label: {
    vi: string;
    en: string;
  };
}

export const STORY_CHAPTERS: readonly StoryChapterMeta[] = [
  { id: 'top', code: '01', label: { vi: 'KHỞI NGUỒN', en: 'ORIGIN' } },
  { id: 'experience', code: '02', label: { vi: 'GIS → PRODUCTION', en: 'GIS → PRODUCTION' } },
  { id: 'projects', code: '03', label: { vi: 'RUST & AI', en: 'RUST & AI' } },
  { id: 'skills', code: '04', label: { vi: 'NĂNG LỰC', en: 'CRAFT & STACK' } },
  { id: 'contact', code: '05', label: { vi: 'LIÊN HỆ', en: 'CONTACT' } },
] as const;

/**
 * Shared frame state read by Three.js and velocity-reactive
 * components with ZERO React re-renders.
 */
export const scrollState: ScrollStoryState = {
  y: 0,
  progress: 0,
  velocity: 0,
  chapter: 0,
};

let activeLenis: Lenis | null = null;

export function scrollToChapter(indexOrId: number | string): void {
  const targetId =
    typeof indexOrId === 'number'
      ? STORY_CHAPTERS[Math.max(0, Math.min(STORY_CHAPTERS.length - 1, indexOrId))]?.id
      : indexOrId;

  if (!targetId) return;
  const el = document.getElementById(targetId);
  if (!el) return;

  const gap =
    indexOrId === 0 || targetId === 'top'
      ? 0
      : parseFloat(document.documentElement.style.getPropertyValue('--story-offset')) || 64;
  if (activeLenis) {
    activeLenis.scrollTo(el.getBoundingClientRect().top + window.scrollY - gap, { duration: 1.15 });
  } else {
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - gap, behavior: 'instant' });
  }
}

export function useScrollStory() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    media.addEventListener('change', () => setReduced(media.matches), { signal });

    let lastScrollY = window.scrollY;
    let cachedMaxScroll = 1;
    let cachedViewportMid = window.innerHeight * 0.42;
    let cachedOffsets: number[] = STORY_CHAPTERS.map(() => 0);

    // Measure layout geometry ONLY on mount / resize / document size change (zero forced reflows on scroll)
    const measureLayout = () => {
      cachedViewportMid = window.innerHeight * 0.42;
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      cachedOffsets = STORY_CHAPTERS.map((ch) => {
        const el = document.getElementById(ch.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : Number.POSITIVE_INFINITY;
      });
    };

    const syncChapter = (scrollY: number) => {
      scrollState.y = scrollY;
      const threshold = scrollY >= cachedMaxScroll - 2 ? Infinity : scrollY + cachedViewportMid;
      let nextChapter = 0;
      for (let i = 0; i < cachedOffsets.length; i++) {
        if (cachedOffsets[i] <= threshold) {
          nextChapter = i;
        }
      }
      if (scrollState.chapter !== nextChapter) {
        scrollState.chapter = nextChapter;
        setActiveChapter(nextChapter);
      }
    };

    const syncProgressFallback = () => {
      const y = window.scrollY;
      scrollState.progress = Math.min(1, Math.max(0, y / cachedMaxScroll));
      scrollState.velocity = (y - lastScrollY) * 0.6;
      lastScrollY = y;
      syncChapter(y);
    };

    measureLayout();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureLayout();

            syncChapter(window.scrollY);
          })
        : null;
    resizeObserver?.observe(document.body);

    const onResize = () => {
      measureLayout();

      syncChapter(window.scrollY);
    };
    window.addEventListener('resize', onResize, { passive: true, signal });

    if (reduced) {
      window.addEventListener('scroll', syncProgressFallback, { passive: true, signal });
      syncProgressFallback();
      return () => {
        controller.abort();
        resizeObserver?.disconnect();
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    activeLenis = lenis;

    lenis.on('scroll', (e: Lenis) => {
      scrollState.progress = Math.min(1, Math.max(0, e.progress || 0));
      scrollState.velocity = e.velocity || 0;

      syncChapter(e.scroll ?? window.scrollY);
    });

    syncProgressFallback();
    setScrollClock((now) => lenis.raf(now));

    return () => {
      setScrollClock();
      controller.abort();
      resizeObserver?.disconnect();
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, [reduced]);

  return {
    activeChapter,
    scrollTo: scrollToChapter,
  };
}
