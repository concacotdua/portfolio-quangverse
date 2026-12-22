import { Plate } from './Plate';
import { lazy, Suspense, useState, useEffect } from 'react';
import type { Lang } from '../data/profile';
import { Navbar } from '../sections/Navbar';
import { url } from '../reader/routes';
import { posts as initial, intro, journalPath } from './index';
import { essays } from './essays';
import type { PublicIndex as Post, Published } from './model';
import { Blocks } from './Body';
import './journal.css';
const Studio = lazy(() => import('./Studio'));

function Experiment({ id, vi }: { id: number; vi: boolean }) {
  const [value, set] = useState([16384, 23, 1][id]);
  const labels = vi
    ? [
        'Dung lượng phản hồi · gzip mức 1, đã bật fast-gzip',
        'Tiến độ đoạn đầu',
        'Quyền hiển thị của repo đích',
      ]
    : [
        'Response size · level 1, fast-gzip enabled',
        'First section progress',
        'Destination repository visibility',
      ];
  const stages = vi ? ['Riêng tư', 'Công khai', 'Chưa xác minh'] : ['Private', 'Public', 'Unknown'];
  return (
    <aside className="experiment">
      <label htmlFor="sample">{labels[id]}</label>
      {id === 2 ? (
        <select id="sample" value={value} onChange={(e) => set(Number(e.target.value))}>
          {stages.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
      ) : (
        <input
          id="sample"
          type="range"
          min={id === 0 ? 16368 : 15}
          max={id === 0 ? 16400 : 31}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
        />
      )}
      <output htmlFor="sample">
        {id === 0
          ? value + ' B → ' + (value <= 16384 ? 'libdeflater' : 'miniz_oxide')
          : id === 1
            ? value + '% → Draw · ' + Math.round(((value - 15) * 100) / 16) + '%'
            : value === 1
              ? vi
                ? 'Giữ PR trong danh sách'
                : 'Include PR'
              : vi
                ? 'Loại PR khỏi danh sách'
                : 'Omit PR'}
      </output>
    </aside>
  );
}
function PostLink({ post, lang }: { post: Post; lang: Lang }) {
  const n = post.art;
  return (
    <a className="post-link" href={journalPath(lang, post.slug)}>
      <Plate id={n} />
      <div>
        <small>{post.topic}</small>
        <h2>
          {post[lang].title} <span aria-hidden>↗</span>
        </h2>
        <p>{post[lang].summary}</p>
      </div>
    </a>
  );
}
export default function Journal({
  lang,
  slug,
  data,
}: {
  lang: Lang;
  slug: string;
  data?: Published;
}) {
  const posts: Post[] = data?.posts ?? initial.map((p, art) => ({ ...p, art }));
  const post = posts.find((p) => p.slug === slug);
  const vi = lang === 'vi';
  const id = post ? posts.indexOf(post) : -1;
  const demo = initial.findIndex((p) => p.slug === slug);
  const body = data?.article
    ? { vi: data.article.vi.sections, en: data.article.en.sections, refs: data.article.refs }
    : !data && demo >= 0
      ? essays[initial[demo].slug]
      : undefined;
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === 'KeyE') {
        e.preventDefault();
        setOpen(true);
      }
    };
    let taps: number[] = [];
    const tap = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.journal h1')) return;
      taps = taps.filter((t) => Date.now() - t < 2600);
      taps.push(Date.now());
      if (taps.length === 5) {
        window.getSelection()?.removeAllRanges();
        setOpen(true);
        taps = [];
      }
    };
    window.addEventListener('keydown', shortcut);
    window.addEventListener('click', tap);
    return () => {
      window.removeEventListener('keydown', shortcut);
      window.removeEventListener('click', tap);
    };
  }, []);
  if (open)
    return (
      <Suspense fallback={<p className="p-8">Đang mở trình biên tập…</p>}>
        <Studio slug={slug} close={() => setOpen(false)} />
      </Suspense>
    );
  const home = url('home', lang);
  function navigate(target: string | number) {
    location.assign(
      home +
        '#' +
        (typeof target === 'string'
          ? target
          : ['top', 'experience', 'projects', 'skills', 'contact'][target]),
    );
  }
  return (
    <>
      <Navbar
        lang={lang}
        view="journal"
        activeChapter={-1}
        onNavigate={navigate}
        onLangChange={(l) => location.assign(journalPath(l, post?.[l].title ? slug : undefined))}
      />
      <main className="journal">
        {post && body ? (
          <article>
            <a className="back" href={journalPath(lang)}>
              ← Engineering Journal
            </a>
            <div className="headline">
              <div>
                <small>{post.topic}</small>
                <h1>{post[lang].title}</h1>
                <p className="byline">
                  Nguyễn Ngọc Quang ·{' '}
                  <time dateTime={post.date}>{post.date.split('-').reverse().join('.')}</time>
                </p>
              </div>
              <Plate id={post.art} />
            </div>
            <div className="columns">
              <nav aria-label={vi ? 'Mục lục' : 'Contents'}>
                <small>{vi ? 'Trong bài' : 'On this page'}</small>
                {body[lang].map(([title], i) => (
                  <a key={i} href={'#part-' + (i + 1)}>
                    {title}
                  </a>
                ))}
              </nav>
              <div className="prose">
                <Blocks
                  sections={body[lang]}
                  demo={demo >= 0 ? <Experiment vi={vi} id={demo} /> : null}
                />
                {body.refs.length > 0 && (
                  <>
                    <small>{vi ? 'Mã nguồn & số liệu' : 'Code & evidence'}</small>
                    <div className="sources">
                      {body.refs.map(([name, href]) => (
                        <a key={href} href={href}>
                          {name} ↗
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            {posts.length > 1 && (
              <>
                <small>{vi ? 'Đọc tiếp' : 'Read next'}</small>
                <PostLink post={posts[(id + 1) % posts.length]} lang={lang} />
              </>
            )}
          </article>
        ) : (
          <>
            <small>Nguyễn Ngọc Quang / 2026</small>
            <h1>Engineering Journal</h1>
            <p className="lede">{intro[lang]}</p>
            {posts.map((p) => (
              <PostLink key={p.slug} lang={lang} post={p} />
            ))}
          </>
        )}
        <footer>
          <a href={home}>← Portfolio</a>
          <a href={journalPath(lang) + 'feed.xml'}>RSS</a>
          <a href="/privacy.html">{vi ? 'Quyền riêng tư' : 'Privacy'}</a>
        </footer>
      </main>
    </>
  );
}
