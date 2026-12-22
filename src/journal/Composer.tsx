import { useRef, useState } from 'react';
import { Bold, Braces, List, Quote, ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import type { DocumentPost, Block, Copy } from './model';
import { Blocks } from './Body';
import { Plate } from './Plate';
import type { Lang } from '../data/profile';

function Text({ text, set }: { text: string; set: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  function wrap(left: string, right: string) {
    const el = ref.current!;
    const { selectionStart: a, selectionEnd: b } = el;
    const selected = text.slice(a, b) || 'nội dung';
    set(text.slice(0, a) + left + selected + right + text.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + left.length, a + left.length + selected.length);
    });
  }
  return (
    <div className="writing">
      <div className="actions">
        {[
          { name: 'In đậm', icon: Bold, left: '**', right: '**' },
          { name: 'Mã nguồn', icon: Braces, left: '`', right: '`' },
          { name: 'Trích dẫn', icon: Quote, left: text ? '\n\n> ' : '> ', right: '' },
          { name: 'Danh sách', icon: List, left: text ? '\n\n- ' : '- ', right: '' },
        ].map(({ name, icon: Icon, left, right }) => (
          <button key={name} title={name} aria-label={name} onClick={() => wrap(left, right)}>
            <Icon size={16} />
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        value={text}
        aria-label="Nội dung"
        rows={5}
        onChange={(e) => set(e.target.value)}
        placeholder="Viết nội dung. Dùng dòng trống để tách đoạn…"
      />
    </div>
  );
}
export function Composer({
  doc,
  edit,
  locked,
}: {
  doc: DocumentPost;
  edit: (p: DocumentPost) => void;
  locked: boolean;
}) {
  const [manual, manualSlug] = useState(!!doc.slug);
  const [lang, langTo] = useState<Lang>('vi');
  const [preview, show] = useState(false);
  const c = doc[lang];
  const patch = (v: Partial<DocumentPost>) => edit({ ...doc, ...v });
  const update = (v: Partial<Copy>) => patch({ [lang]: { ...c, ...v } });
  const section = (i: number, block: Block) =>
    update({ sections: c.sections.map((v, j) => (i === j ? block : v)) });
  function move(i: number, by: number) {
    const sections = [...c.sections];
    const [item] = sections.splice(i, 1);
    sections.splice(i + by, 0, item);
    update({ sections });
  }
  const words = c.sections.flat().join(' ').trim().split(/\s+/).filter(Boolean).length;
  return (
    <>
      <div className="switches">
        <div>
          {(['vi', 'en'] as const).map((l) => (
            <button key={l} aria-pressed={lang === l} onClick={() => langTo(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <span>
          {words} từ · {Math.max(1, Math.ceil(words / 220))} phút
        </span>
        <button aria-pressed={preview} onClick={() => show(!preview)}>
          {preview ? 'Soạn bài' : 'Xem trước'}
        </button>
      </div>
      {preview ? (
        <div className="journal proof" lang={lang}>
          <small>{doc.topic}</small>
          <h1>{c.title || 'Chưa có tiêu đề'}</h1>
          <Plate id={doc.art} />
          <div className="prose">
            <Blocks sections={c.sections} />
          </div>
          <div className="sources">
            {doc.refs.map(([name], i) => (
              <span key={i}>{name} ↗</span>
            ))}
          </div>
        </div>
      ) : (
        <>
          <label className="caption">
            Tiêu đề {lang.toUpperCase()}
            <textarea
              className="post-title"
              rows={2}
              value={c.title}
              maxLength={160}
              placeholder="Câu chuyện kỹ thuật của anh…"
              onChange={(e) => {
                const title = e.target.value;
                if (lang === 'vi' && !manual && !locked)
                  patch({
                    vi: { ...c, title },
                    slug: title
                      .normalize('NFD')
                      .replace(/\p{M}/gu, '')
                      .toLowerCase()
                      .replaceAll('đ', 'd')
                      .replace(/[^a-z0-9]+/g, '-')
                      .slice(0, 84)
                      .replace(/^-|-$/g, ''),
                  });
                else update({ title });
              }}
            />
          </label>
          <label className="caption">
            Tóm tắt · {c.summary.length}/360
            <textarea
              rows={3}
              placeholder="Điều người đọc sẽ học được"
              value={c.summary}
              maxLength={360}
              onChange={(e) => update({ summary: e.target.value })}
            />
          </label>
          <details open={!locked}>
            <summary>Đường dẫn, chủ đề và minh họa</summary>
            <div className="fields">
              <label>
                Đường dẫn
                <input
                  disabled={locked}
                  placeholder="ten-bai-viet"
                  value={doc.slug}
                  maxLength={84}
                  onChange={(e) => {
                    manualSlug(true);
                    patch({ slug: e.target.value.toLowerCase() });
                  }}
                />
              </label>
              <label>
                Chủ đề
                <input
                  placeholder="Rust / Web"
                  value={doc.topic}
                  maxLength={60}
                  onChange={(e) => patch({ topic: e.target.value })}
                />
              </label>
              <label>
                Ngày bài viết
                <input
                  type="date"
                  value={doc.date}
                  onChange={(e) => patch({ date: e.target.value })}
                />
              </label>
            </div>
            <div className="art">
              {['Nén', 'Quỹ đạo', 'Phân nhánh'].map((name, i) => (
                <button key={i} aria-pressed={doc.art === i} onClick={() => patch({ art: i })}>
                  <Plate id={i} />
                  {name}
                </button>
              ))}
            </div>
          </details>
          {c.sections.map(([title, a, b], i) => (
            <section key={i}>
              <div className="actions">
                <small>Mục {String(i + 1).padStart(2, '0')}</small>
                <button disabled={!i} aria-label="Đưa lên" onClick={() => move(i, -1)}>
                  <ArrowUp size={16} />
                </button>
                <button
                  disabled={i === c.sections.length - 1}
                  aria-label="Đưa xuống"
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  aria-label="Xóa mục"
                  onClick={() => {
                    if (!(title || a || b) || confirm('Xóa mục này khỏi bản soạn?'))
                      update({ sections: c.sections.filter((_, j) => j !== i) });
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <input
                className="subheading"
                aria-label="Tên mục"
                value={title}
                placeholder="Tiêu đề mục"
                onChange={(e) => section(i, [e.target.value, a, b])}
              />
              <Text text={a} set={(v) => section(i, [title, v, b])} />
              {b && <Text text={b} set={(v) => section(i, [title, a, v])} />}
            </section>
          ))}
          <button
            className="outline"
            onClick={() => update({ sections: [...c.sections, ['', '', '']] })}
          >
            <Plus size={15} /> Thêm mục
          </button>
          <details>
            <summary>Nguồn tham khảo · {doc.refs.length}</summary>
            {doc.refs.map(([name, href], i) => (
              <div key={i} className="reference">
                <input
                  placeholder="Tên nguồn"
                  value={name}
                  onChange={(e) =>
                    patch({ refs: doc.refs.map((r, j) => (j === i ? [e.target.value, href] : r)) })
                  }
                />
                <input
                  placeholder="https://"
                  value={href}
                  onChange={(e) =>
                    patch({ refs: doc.refs.map((r, j) => (j === i ? [name, e.target.value] : r)) })
                  }
                />
                <button
                  aria-label="Bỏ nguồn"
                  onClick={() => patch({ refs: doc.refs.filter((_, j) => j !== i) })}
                >
                  ×
                </button>
              </div>
            ))}
            <button onClick={() => patch({ refs: [...doc.refs, ['', '']] })}>+ Thêm nguồn</button>
          </details>
        </>
      )}
    </>
  );
}
