import { usePosts } from '../journal/usePosts';
import { journalPath } from '../journal/index';
import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';
import { applyTheme } from '../components/bespoke/ThemePicker';
import { url, cv, studies, type Study, type View } from './routes';
import './commands.css';

const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd').trim();
type Action = { title: string; tag: string; run?: () => void; href?: string; download?: boolean };
export default function Commands({
  lang,
  view,
  close,
  navigate,
}: {
  lang: Lang;
  view: View;
  close: () => void;
  navigate: (i: number | string) => void;
}) {
  const posts = usePosts(lang);
  const modal = useRef<HTMLDialogElement>(null);
  const [query, search] = useState('');
  const [index, select] = useState(0);
  const [status, notify] = useState('');
  const vi = lang === 'vi';
  useEffect(() => {
    const el = modal.current!;
    el.showModal();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
      el.close();
    };
  }, []);
  useEffect(() => {
    modal.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [index, query]);
  const actions: Action[] = [
    view === 'recruiter'
      ? {
          title: vi ? 'Khám phá portfolio' : 'Explore portfolio',
          tag: '3D',
          href: url('home', lang),
        }
      : { title: vi ? 'Hồ sơ nhanh' : 'Recruiter view', tag: 'CV', href: url('recruiter', lang) },
    ...(['experience', 'projects', 'skills', 'contact'] as const).map((id, i) => ({
      title: PROFILE.nav[id][lang],
      tag: '0' + (i + 2),
      run: () => navigate(id),
    })),
    ...(Object.keys(studies) as Study[]).map((k) => ({
      title: studies[k],
      tag: vi ? 'Kiến trúc' : 'Architecture',
      href: url(k, lang),
    })),
    ...(['vi', 'en'] as const).map((k) => ({
      title: (vi ? 'Tải CV ' : 'Download CV ') + (k === 'vi' ? 'Tiếng Việt' : 'English'),
      tag: 'PDF',
      href: cv(k),
      download: true,
    })),
    {
      title: vi ? 'Sao chép email' : 'Copy email',
      tag: '@',
      run: async () => {
        try {
          await navigator.clipboard.writeText(PROFILE.email);
          notify(vi ? 'Đã sao chép email' : 'Email copied');
        } catch {
          notify(PROFILE.email);
        }
      },
    },
    {
      title: vi ? 'Đổi giao diện sáng / tối' : 'Switch light / dark theme',
      tag: '◐',
      run: () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'),
    },
    {
      title: vi ? 'Hoạt động GitHub' : 'GitHub activity',
      tag: 'Public',
      run: () => navigate('github'),
    },
    { title: 'Engineering Journal', tag: vi ? 'Bài viết' : 'Articles', href: journalPath(lang) },
    ...posts.map((post) => ({
      title: post[lang].title,
      tag: post.topic,
      href: journalPath(lang, post.slug),
    })),
    { title: 'GitHub', tag: '↗', href: PROFILE.github },
  ];
  const results = actions.filter((a) => fold(a.title + ' ' + a.tag).includes(fold(query)));
  function activate(a: Action) {
    if (a.tag !== '@') close();
    a.run?.();
  }
  const label = vi ? 'Tìm trang hoặc thao tác' : 'Search pages and actions';
  return (
    <dialog
      className="mq-command"
      data-lenis-prevent
      ref={modal}
      aria-label={label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <div className="query">
          <Search size={19} />
          <input
            role="combobox"
            aria-autocomplete="list"
            aria-expanded
            aria-controls="results"
            aria-activedescendant={results.length ? 'result-' + index : undefined}
            aria-label={label}
            placeholder={label}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              select(0);
              notify('');
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || !results.length) return;
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                select(
                  (index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length,
                );
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('result-' + index)?.click();
              }
            }}
          />
          <button aria-label={vi ? 'Đóng' : 'Close'} onClick={close}>
            <X size={19} />
          </button>
        </div>
        <div role="listbox" id="results" aria-label={label}>
          {results.map((a, i) => {
            const props = {
              role: 'option',
              id: 'result-' + i,
              tabIndex: -1,
              'aria-selected': i === index,
              onClick: () => activate(a),
            };
            const content = (
              <>
                {a.title}
                <small>{a.tag}</small>
              </>
            );
            return a.href ? (
              <a key={a.title} {...props} href={a.href} download={a.download}>
                {content}
              </a>
            ) : (
              <button key={a.title} {...props}>
                {content}
              </button>
            );
          })}
        </div>
        <p role="status">
          {status ||
            (!results.length
              ? vi
                ? 'Không tìm thấy kết quả'
                : 'No results'
              : vi
                ? '↑ ↓  Chọn    ↵  Mở    Esc  Đóng'
                : '↑ ↓  Select    ↵  Open    Esc  Close')}
        </p>
      </div>
    </dialog>
  );
}
