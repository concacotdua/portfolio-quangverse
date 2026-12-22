import { useEffect, useRef, useState } from 'react';
import { PROFILE, type Lang } from '../../data/profile';
import './footprint.css';

type Kind = 'updates' | 'merged' | 'releases';
type Entry = { repo: string; at: string; language?: string; number?: number };
type Feed = Record<Kind, Entry[] | null> & { checkedAt: string };
const kinds: Kind[] = ['updates', 'merged', 'releases'];

function Branch() {
  return (
    <svg
      className="git-branch"
      viewBox="0 0 180 62"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path strokeDasharray="2 4" opacity=".35" d="M0 15H180M0 47H180" />
      <path d="M7 15H173" />
      <path stroke="var(--color-cyan-300)" d="M28 15C49 15 39 47 62 47H113C136 47 126 15 148 15" />
      {[28, 92, 148].map((x) => (
        <circle key={x} cx={x} cy="15" r="4" fill="var(--color-paper)" />
      ))}
      <g stroke="var(--color-cyan-300)" fill="var(--color-paper)">
        <circle cx="62" cy="47" r="4" />
        <circle cx="113" cy="47" r="4" />
      </g>
      <circle cx="148" cy="15" r="9" opacity=".45" />
      <path d="m168 10 5 5-5 5" />
    </svg>
  );
}

export function Footprint({ lang }: { lang: Lang }) {
  const vi = lang === 'vi';
  const section = useRef<HTMLElement>(null);
  const [kind, setKind] = useState<Kind>('updates');
  const [feed, setFeed] = useState<Feed>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let near = false,
      timer: number | undefined,
      loading = false,
      next = 0;
    const controller = new AbortController();
    async function sync() {
      clearTimeout(timer);
      if (!near || document.hidden || loading || controller.signal.aborted) return;
      if (Date.now() < next) {
        timer = window.setTimeout(sync, next - Date.now());
        return;
      }
      loading = true;
      setFailed(false);
      try {
        const r = await fetch('/api/footprint', {
          credentials: 'omit',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        if (!r.ok) throw Error();
        const data: Feed = await r.json();
        if (
          !Number.isFinite(Date.parse(data.checkedAt)) ||
          Date.now() - Date.parse(data.checkedAt) > 660000
        )
          throw Error();
        setFeed(data);
        next =
          Date.now() +
          Math.max(30000, Math.min(600000, Date.parse(data.checkedAt) + 600000 - Date.now()));
      } catch {
        if (controller.signal.aborted) return;
        setFeed(undefined);
        setFailed(true);
        next = Date.now() + 60000;
      } finally {
        loading = false;
      }
      void sync();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        void sync();
      },
      { rootMargin: '320px' },
    );
    observer.observe(section.current!);
    document.addEventListener('visibilitychange', sync);
    return () => {
      controller.abort();
      observer.disconnect();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [attempt]);
  const labels = {
    updates: vi ? 'Kho mã' : 'Repositories',
    merged: vi ? 'PR đã gộp' : 'Merged PRs',
    releases: vi ? 'Bản phát hành' : 'Releases',
  };
  const rows = feed?.[kind];
  const time = new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return (
    <section id="github" aria-labelledby="git-title" ref={section} className="git-feed">
      <div className="git-head">
        <div>
          <a href={PROFILE.github}>github.com/concacotdua ↗</a>
          <h3 id="git-title">{vi ? 'Hoạt động công khai' : 'Public activity'}</h3>
        </div>
        <Branch />
      </div>
      <div className="git-filters" role="group" aria-label="GitHub">
        {kinds.map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>
            {labels[k]}
          </button>
        ))}
      </div>
      <div className="git-rows" aria-live="polite">
        {failed || rows === null ? (
          <div className="git-state">
            {vi ? 'Chưa thể tải dữ liệu GitHub.' : 'GitHub data is unavailable.'}{' '}
            <button
              onClick={() => {
                setFeed(undefined);
                retry((v) => v + 1);
              }}
            >
              {vi ? 'Thử lại' : 'Retry'}
            </button>
          </div>
        ) : !rows ? (
          <div className="git-state">{vi ? 'Đang tải hoạt động…' : 'Loading activity…'}</div>
        ) : !rows.length ? (
          <div className="git-state">
            {vi
              ? 'Chưa có hoạt động loại này trong dữ liệu công khai gần đây.'
              : 'No recent public activity in this category.'}{' '}
            <a href={PROFILE.github}>GitHub ↗</a>
          </div>
        ) : (
          rows.map(({ repo, number, at, language }, i) => {
            const suffix = number ? '/pull/' + number : kind === 'releases' ? '/releases' : '';
            return (
              <a
                key={repo + suffix + at + i}
                className="git-row"
                href={'https://github.com/' + repo + suffix}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  {repo.replace(/^concacotdua\//, '')}
                  {number && <b> #{number}</b>}
                </span>
                <small>{language || (number ? 'PR' : kind === 'releases' ? 'Release' : '')}</small>
                <time dateTime={at}>{time.format(new Date(at))}</time>
                <span aria-hidden>↗</span>
              </a>
            );
          })
        )}
      </div>
      <div className="git-note">
        <span>
          {vi ? 'Gióng · Bản vá gzip' : 'Gióng · gzip patch'}{' '}
          <a href="https://github.com/giong-run/Giong/pull/429">#429</a>{' '}
          {vi ? 'tích hợp qua' : 'adopted in'}{' '}
          <a href="https://github.com/giong-run/Giong/pull/500">#500</a>
        </span>
        {feed && (
          <time dateTime={feed.checkedAt}>
            {vi ? 'Đồng bộ' : 'Synced'}{' '}
            {new Date(feed.checkedAt).toLocaleTimeString(vi ? 'vi-VN' : 'en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </time>
        )}
      </div>
    </section>
  );
}
