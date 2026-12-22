import { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import type { Lang } from '../../data/profile';

const choices = [
  { id: 'light', icon: Sun, vi: 'Sáng', en: 'Light' },
  { id: 'dark', icon: Moon, vi: 'Tối', en: 'Dark' },
  { id: 'system', icon: Monitor, vi: 'Theo hệ thống', en: 'System' },
] as const;
type Mode = (typeof choices)[number]['id'];

export function applyTheme(value: Mode) {
  const root = document.documentElement;
  root.dataset.preference = value;
  root.dataset.theme =
    value === 'system'
      ? matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : value;
  try {
    localStorage.setItem('mq-theme', value);
  } catch {
    /* Private browsing may block persistence. */
  }
}
export function ThemePicker({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('system');
  const trigger = useRef<HTMLButtonElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const label = lang === 'vi' ? 'Giao diện' : 'Theme';
  useEffect(() => {
    const root = document.documentElement;
    const system = matchMedia('(prefers-color-scheme: light)');
    const update = () => {
      if (root.dataset.preference === 'system')
        root.dataset.theme = system.matches ? 'light' : 'dark';
    };
    const sync = () =>
      setMode(choices.find((c) => c.id === root.dataset.preference)?.id ?? 'system');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-preference'] });
    update();
    system.addEventListener('change', update);
    return () => {
      observer.disconnect();
      system.removeEventListener('change', update);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!group.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  function choose(value: Mode) {
    applyTheme(value);
    setMode(value);
    close();
  }
  const hint = label + ' · ' + choices.find((c) => c.id === mode)![lang];
  return (
    <div
      className="relative"
      ref={group}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') close();
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-label={hint}
        title={hint}
        aria-expanded={open}
        aria-controls="theme-options"
        onClick={() => setOpen((v) => !v)}
        className="theme-trigger grid size-9 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/[0.03] text-zinc-200 hover:border-emerald-400/60 hover:text-emerald-300"
      >
        <Sun size={17} aria-hidden="true" />
        <Moon size={17} aria-hidden="true" />
      </button>
      <div
        hidden={!open}
        id="theme-options"
        role="group"
        aria-label={label}
        className="absolute -right-8 top-11 w-48 rounded-2xl border border-white/15 bg-paper p-1.5 text-sm shadow-xl"
      >
        {choices.map(({ id, icon: Icon, ...title }) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => choose(id)}
            className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-zinc-200 hover:bg-white/10 aria-pressed:bg-emerald-400/10 aria-pressed:text-emerald-300"
          >
            <Icon size={16} aria-hidden="true" />
            {title[lang]}
            {mode === id && <Check className="ml-auto" size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}
