import { SymbolMark } from './Symbol';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Download, Mail } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';
import { Navbar } from '../sections/Navbar';
import { getCase, type Case } from './cases';
import { cv, url, studies, type Study } from './routes';
import './reader.css';

function Diagram({ data, vi }: { data: Case; vi: boolean }) {
  const [node, pick] = useState(data.hub[0]);
  const cols = [data.inputs, [data.hub], data.outputs];
  const nodes = cols.flat();
  const point = (i: number, n: number) => 100 + 64 * (i - (n - 1) / 2);
  return (
    <figure className="blueprint">
      <figcaption>
        {vi ? 'Kiến trúc giản lược' : 'Architecture overview'}
        <small>{vi ? 'Chọn một thành phần' : 'Select a component'}</small>
      </figcaption>
      <div className="network">
        <svg viewBox="0 0 360 200" preserveAspectRatio="none" aria-hidden="true">
          {cols.map(
            (col, x) =>
              x !== 1 &&
              col.map(([name], i) => {
                const y = point(i, col.length);
                const d =
                  x === 0
                    ? 'M46 ' + y + ' C125 ' + y + ' 90 100 180 100'
                    : 'M180 100 C267 100 227 ' + y + ' 314 ' + y;
                return (
                  <g key={name}>
                    <path d={d} />
                    <path
                      className={node === name || node === data.hub[0] ? 'signal' : 'quiet'}
                      d={d}
                    />
                  </g>
                );
              }),
          )}
        </svg>
        {cols.map((col, x) =>
          col.map(([name], i) => (
            <button
              key={name}
              style={{ left: (46 + 134 * x) / 3.6 + '%', top: point(i, col.length) / 2 + '%' }}
              aria-pressed={node === name}
              onClick={() => pick(name)}
            >
              <SymbolMark name={name} />
              <span>{name}</span>
            </button>
          )),
        )}
      </div>
      <p aria-live="polite">
        <strong>{node}</strong> {nodes.find(([name]) => name === node)?.[1]}
      </p>
    </figure>
  );
}
const keys = Object.keys(studies) as Study[];
function Brief({ lang }: { lang: Lang }) {
  const vi = lang === 'vi';
  return (
    <>
      <div className="brief-intro">
        <div>
          <span className="eyebrow">Product Engineer / Full-stack & AI</span>
          <h1>{PROFILE.name}</h1>
          <p>
            {vi
              ? 'Hơn 2 năm xây dựng sản phẩm web cho vận hành dịch vụ, thương mại điện tử và GIS. Tôi cũng phát triển công cụ AI giúp người làm phim duyệt nội dung trước khi dựng.'
              : '2+ years building web products for field services, commerce and GIS. I also build AI tools that let creators review content before rendering video.'}
          </p>
        </div>
        <aside>
          <a className="download" href={cv(lang)} download>
            <Download size={17} />
            {vi ? 'Tải CV tiếng Việt' : 'Download English CV'}
          </a>
          <a href={cv(vi ? 'en' : 'vi')} download>
            <Download size={16} />
            {vi ? 'CV tiếng Anh' : 'Vietnamese CV'}
          </a>
          <a href={'mailto:' + PROFILE.email}>
            <Mail size={16} />
            {PROFILE.email}
          </a>
        </aside>
      </div>
      <h2>{vi ? 'Kinh nghiệm & đóng góp' : 'Experience & contributions'}</h2>
      {keys.map((k) => {
        const d = getCase(k, lang);
        const exp = PROFILE.experiences.find((e) => e.id === k);
        return (
          <a key={k} className="record" href={url(k, lang)}>
            <div>
              <small>{exp?.period[lang] ?? 'Open source · PR #500'}</small>
              <h3>{studies[k]}</h3>
            </div>
            <div>
              <p>{d.narrative[2]}</p>
              <strong>{d.outcome}</strong>
            </div>
            <ArrowUpRight size={21} />
          </a>
        );
      })}
      <div className="tools">
        <b>{vi ? 'Công nghệ chính' : 'Core tools'}</b>React · Next.js · TypeScript · Node.js · MySQL
        · PostgreSQL · Rust · Playwright
      </div>
    </>
  );
}
function StudyPage({ id, lang }: { id: Study; lang: Lang }) {
  const vi = lang === 'vi';
  const data = getCase(id, lang);
  const labels = vi
    ? ['Bài toán', 'Ràng buộc', 'Quyết định kỹ thuật', 'Đánh đổi', 'Kết quả']
    : ['Problem', 'Constraints', 'Engineering decision', 'Trade-offs', 'Impact'];
  return (
    <article>
      <span className="eyebrow">
        {studies[id]} / 0{keys.indexOf(id) + 1}
      </span>
      <h1>{data.headline}</h1>
      <strong>{data.outcome}</strong>
      <div className="analysis">
        <Diagram data={data} vi={vi} />
        <div>
          {labels.map((l, i) => (
            <section key={i}>
              <h2>
                <small>0{i + 1}</small>
                {l}
              </h2>
              <p>{data.narrative[i]}</p>
            </section>
          ))}
          {id === 'giong' && (
            <a href={PROFILE.projects.find((p) => p.hasBenchmark)?.repoUrl}>GitHub · PR #500 ↗</a>
          )}
        </div>
      </div>
      <nav>
        {keys
          .filter((k) => k !== id)
          .map((k) => (
            <a key={k} href={url(k, lang)}>
              {studies[k]} ↗
            </a>
          ))}
      </nav>
    </article>
  );
}

export default function Reader({ view }: { view: Study | 'recruiter' }) {
  const [lang, setLang] = useState<Lang>('vi');
  useEffect(() => {
    if (new URLSearchParams(location.search).get('lang') === 'en') setLang('en');
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  function change(next: Lang) {
    setLang(next);
    history.replaceState(null, '', url(view, next));
  }
  function navigate(target: string | number) {
    location.assign(
      url('home', lang) +
        '#' +
        (typeof target === 'string'
          ? target
          : ['top', 'experience', 'projects', 'skills', 'contact'][target]),
    );
  }
  return (
    <>
      <Navbar
        view={view}
        lang={lang}
        onLangChange={change}
        activeChapter={-1}
        onNavigate={navigate}
      />
      <main className="reader">
        {view === 'recruiter' ? <Brief lang={lang} /> : <StudyPage id={view} lang={lang} />}
        <footer>
          <a href={url('home', lang)}>
            ← {lang === 'vi' ? 'Khám phá portfolio' : 'Explore portfolio'}
          </a>
          <a href="/privacy.html">{lang === 'vi' ? 'Quyền riêng tư' : 'Privacy'}</a>
        </footer>
      </main>
    </>
  );
}
