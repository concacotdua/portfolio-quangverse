import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import type { Lang } from '../data/profile';
import type { DocumentPost, Resume } from './model';
const Panel = lazy(() => import('./Studio'));
export type Canvas = {
  lang: Lang;
  resume?: Resume;
  article?: DocumentPost;
  posts: DocumentPost[];
};
export type Stage = {
  slug: string;
  lang: Lang;
  resumeMode?: boolean;
  children: (canvas?: Canvas) => ReactNode;
};
export function Hidden(props: Stage) {
  const [open, set] = useState(false);
  useEffect(() => {
    if (open) return;
    const shortcut = (e: KeyboardEvent) => {
      if (!e.repeat && (e.metaKey || e.ctrlKey) && e.shiftKey && e.code === 'KeyE') {
        e.preventDefault();
        set(true);
      }
    };
    let taps: number[] = [];
    const tap = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.journal h1,.brief-intro h1'))
        return;
      taps = taps.filter((t) => Date.now() - t < 2600);
      taps.push(Date.now());
      if (taps.length === 5) {
        window.getSelection()?.removeAllRanges();
        set(true);
      }
    };
    window.addEventListener('keydown', shortcut);
    window.addEventListener('click', tap);
    return () => {
      window.removeEventListener('keydown', shortcut);
      window.removeEventListener('click', tap);
    };
  }, [open]);
  if (!open) return props.children();
  return (
    <Suspense fallback={props.children()}>
      <Panel {...props} close={() => set(false)} />
    </Suspense>
  );
}
