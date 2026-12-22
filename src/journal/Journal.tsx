import { useState } from 'react';
import type { Lang } from '../data/profile';
import { Navbar } from '../sections/Navbar';
import { url } from '../reader/routes';
import { posts, intro, journalPath, type Post } from './index';
import { essays } from './essays';
import './journal.css';

function Plate({ id }: { id: number }) {
  return (
    <svg
      className={'plate plate-' + id}
      viewBox="0 0 360 190"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M18 25v-9h9m306 0h9v9M18 165v9h9m306 0h9v-9" opacity=".6" />
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} opacity=".18" strokeDasharray="1.5 8" d={'M' + (36 + i * 16) + ' 20v150'} />
      ))}
      {id === 0 ? (
        Array.from({ length: 19 }, (_, i) => (
          <path
            key={i}
            strokeWidth={i === 9 ? 3 : 1.25}
            opacity={0.6 + 0.4 * Math.cos(i)}
            d={
              'M38 ' +
              (32 + i * 7) +
              ' H96 C176 ' +
              (32 + i * 7) +
              ' 154 ' +
              (75 + i * 2.2) +
              ' 233 ' +
              (75 + i * 2.2) +
              ' H322'
            }
          />
        ))
      ) : id === 1 ? (
        <>
          {Array.from({ length: 15 }, (_, i) => (
            <rect
              key={i}
              x="-16"
              y="-16"
              width="32"
              height="32"
              rx="6"
              transform={
                'translate(' +
                (51 + i * 18.3) +
                ' ' +
                (133 - 81 * Math.sin((i * Math.PI) / 14)) +
                ') rotate(' +
                (i * 7 - 49) +
                ')'
              }
              opacity={i === 7 ? 1 : 0.48}
              strokeWidth={i === 7 ? 3 : 1.3}
            />
          ))}
          <path d="M49 96V62h40M49 62l30 28M310 96V62h-40m40 0-30 28" />
        </>
      ) : (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={'M38 ' + (43 + i * 26) + 'h87l37 ' + (26 - i * 13)} />
          ))}
          <path d="M162 41l38 18v64l-38 20zM174 49v86M186 54v76M201 91h56q12 0 12-15V51h43M201 91h111M201 91h37q12 0 12 15v30h62" />
          {[51, 91, 136].map((y) => (
            <circle key={y} cx="316" cy={y} r="5" />
          ))}
        </>
      )}
    </svg>
  );
}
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
  const n = posts.indexOf(post);
  return (
    <a className="post-link" href={journalPath(lang, post.slug)}>
      <Plate id={n} />
      <div>
        <small>
          0{n + 1} / {post.topic}
        </small>
        <h2>
          {post[lang].title} <span aria-hidden>↗</span>
        </h2>
        <p>{post[lang].summary}</p>
      </div>
    </a>
  );
}
export default function Journal({ lang, slug }: { lang: Lang; slug: string }) {
  const post = posts.find((p) => p.slug === slug);
  const vi = lang === 'vi';
  const id = post ? posts.indexOf(post) : -1;
  const body = post && essays[post.slug];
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
        onLangChange={(l) => location.assign(journalPath(l, slug))}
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
              <Plate id={id} />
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
                {body[lang].map(([title, a, b], i) => (
                  <section key={i} id={'part-' + (i + 1)}>
                    <h2>{title}</h2>
                    <p>{a}</p>
                    <p>{b}</p>
                    {i === 1 && <Experiment vi={vi} id={id} />}
                  </section>
                ))}
                <small>{vi ? 'Mã nguồn & số liệu' : 'Code & evidence'}</small>
                <div className="sources">
                  {body.refs.map(([name, href]) => (
                    <a key={href} href={href}>
                      {name} ↗
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <small>{vi ? 'Đọc tiếp' : 'Read next'}</small>
            <PostLink post={posts[(id + 1) % posts.length]} lang={lang} />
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
