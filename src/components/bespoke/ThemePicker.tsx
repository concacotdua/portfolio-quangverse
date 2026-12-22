import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { Lang } from '../../data/profile';

export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.preference = next;
  root.dataset.theme = next;
  try {
    localStorage.setItem('mq-theme', next);
  } catch {
    // The current page can still switch themes with storage disabled.
  }
}

export function ThemePicker({ lang }: { lang: Lang }) {
  useEffect(() => {
    const root = document.documentElement;
    const system = matchMedia('(prefers-color-scheme: light)');
    const update = () => {
      if (root.dataset.preference === 'system')
        root.dataset.theme = system.matches ? 'light' : 'dark';
    };
    update();
    system.addEventListener('change', update);
    return () => system.removeEventListener('change', update);
  }, []);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-trigger grid size-10 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-200 transition-colors hover:bg-emerald-500/10 hover:text-emerald-300"
    >
      <Sun size={19} aria-hidden="true" />
      <Moon size={19} aria-hidden="true" />
      <span className="sr-only to-dark">{lang === 'vi' ? 'Chuyển sang chế độ tối' : 'Switch to dark mode'}</span>
      <span className="sr-only to-light">{lang === 'vi' ? 'Chuyển sang chế độ sáng' : 'Switch to light mode'}</span>
    </button>
  );
}
