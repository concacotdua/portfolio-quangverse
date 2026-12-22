import { useEffect, useState } from 'react';
import { posts } from './index';
import type { PublicIndex } from './model';
import type { Lang } from '../data/profile';
export function usePosts(lang: Lang) {
  const [list, set] = useState<PublicIndex[]>([]);
  useEffect(() => {
    let active = true;
    if (import.meta.env.DEV) {
      set(posts.map((p, art) => ({ ...p, art })));
      return;
    }
    fetch('/api/read?format=list', { credentials: 'omit' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data)) set(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return list.filter((p) => p[lang].title);
}
