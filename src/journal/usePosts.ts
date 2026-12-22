import { useEffect, useState } from 'react';

import type { PublicIndex } from './model';
import type { Lang } from '../data/profile';
export function usePosts(lang: Lang) {
  const [list, set] = useState<PublicIndex[]>([]);
  useEffect(() => {
    let active = true;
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
