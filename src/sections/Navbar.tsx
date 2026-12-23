import { IndexLink } from '../components/IndexLink';
import { ThemePicker } from '../components/bespoke/ThemePicker';
import { lazy, Suspense, useEffect, useState } from 'react';
import { url, type View } from '../reader/routes';
const Commands = lazy(() => import('../reader/Commands'));
import { Search, Github } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';

interface NavbarProps {
  view?: View;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  activeChapter: number;
  onNavigate: (indexOrId: number | string) => void;
}

export function Navbar({
  view = 'home',
  lang,
  onLangChange,
  activeChapter,
  onNavigate,
}: NavbarProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!e.repeat) setOpen((v) => !v);
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  const vi = lang === 'vi';
  const links = [
    { id: 'experience', chapterIndex: 1, label: PROFILE.nav.experience[lang], num: '02' },
    { id: 'projects', chapterIndex: 2, label: PROFILE.nav.projects[lang], num: '03' },
    { id: 'skills', chapterIndex: 3, label: PROFILE.nav.skills[lang], num: '04' },
    { id: 'contact', chapterIndex: 4, label: PROFILE.nav.contact[lang], num: '05' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.06] bg-paper/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-1 px-2 min-[360px]:gap-2 min-[360px]:px-4 sm:px-6 lg:px-8">
        <a
          href={view === 'journal' ? url('home', lang) : '#top'}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(0);
          }}
          aria-label={
            lang === 'vi'
              ? `${PROFILE.shortName} · Về đầu trang`
              : `${PROFILE.shortName} · Back to top`
          }
          className="group flex min-h-11 shrink-0 items-center gap-2.5 rounded-full text-sm font-semibold tracking-tight text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
        >
          <img
            src={PROFILE.avatar}
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-full object-cover ring-1 ring-white/15 transition-shadow duration-150 group-hover:ring-emerald-300/70"
          />
          <span className="hidden min-[500px]:inline whitespace-nowrap font-display tracking-tight sm:text-base">
            {PROFILE.shortName}
          </span>
        </a>

        <nav className="hidden items-center gap-1 min-[1210px]:flex" aria-label="Primary">
          {links.map((link) => {
            const isActive = activeChapter === link.chapterIndex;
            return (
              <a
                key={link.id}
                href={view === 'journal' ? url('home', lang) + '#' + link.id : '#' + link.id}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.chapterIndex);
                }}
                className={`group flex items-center gap-1.5 rounded-lg px-1.5 lg:px-3 py-1.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-200'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                }`}
              >
                <span
                  className={`hidden min-[1370px]:inline font-mono text-[11px] ${
                    isActive
                      ? 'text-emerald-300'
                      : 'text-emerald-400/70 group-hover:text-emerald-300'
                  }`}
                >
                  {link.num}
                </span>
                <span>{link.label}</span>
              </a>
            );
          })}
          <a
            className="px-2 py-2 text-sm text-zinc-300 hover:text-emerald-300 aria-current:text-emerald-300"
            href={url('journal', lang)}
            aria-current={view === 'journal' ? 'true' : undefined}
          >
            Journal
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 min-[360px]:gap-1.5 sm:gap-2.5">
          <IndexLink lang={lang} />
          <button
            type="button"
            aria-label={vi ? 'Tìm kiếm và lệnh' : 'Search and commands'}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className="flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-white/10 text-zinc-300 hover:text-emerald-300 xl:px-3"
          >
            <Search size={16} />
            <kbd className="hidden xl:block text-xs">⌘ K</kbd>
          </button>
          {open && (
            <Suspense>
              <Commands
                lang={lang}
                view={view}
                close={() => setOpen(false)}
                navigate={onNavigate}
              />
            </Suspense>
          )}

          {/* VI / EN Toggle */}
          <div
            className="relative flex items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <span className="relative flex">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-emerald-400 motion-safe:transition-transform motion-safe:duration-200"
                style={{ transform: lang === 'en' ? 'translateX(100%)' : 'none' }}
              />
              {(['vi', 'en'] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLangChange(code)}
                    aria-pressed={active}
                    className={`relative z-10 cursor-pointer rounded-full px-2.5 py-1.5 font-mono text-xs font-medium uppercase transition-colors ${
                      active ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemePicker lang={lang} />
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              className="flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-200 transition-colors hover:bg-emerald-500/10 hover:text-emerald-300"
            >
              <Github className="size-5" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
