import { ArrowDown, ArrowUp } from 'lucide-react';
import type { Lang } from '../data/profile';
import type { Resume } from './model';
export function ResumeForm({
  doc,
  edit,
  lang,
  change,
}: {
  doc: Resume;
  edit: (value: Resume) => void;
  lang: Lang;
  change: (lang: Lang) => void;
}) {
  function move(i: number, offset: number) {
    const records = [...doc.records];
    records.splice(i + offset, 0, ...records.splice(i, 1));
    edit({ ...doc, records });
  }
  return (
    <>
      <div className="switches">
        <div>
          {(['vi', 'en'] as const).map((l) => (
            <button key={l} aria-pressed={lang === l} onClick={() => change(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <span>Hồ sơ web · PDF riêng</span>
      </div>
      <label>
        Họ tên
        <input
          name="name"
          value={doc.name}
          onChange={(e) => edit({ ...doc, name: e.target.value })}
        />
      </label>
      <label>
        Định vị
        <input
          name="role"
          value={doc.role}
          onChange={(e) => edit({ ...doc, role: e.target.value })}
        />
      </label>
      <label>
        Giới thiệu
        <textarea
          name="intro"
          rows={5}
          value={doc[lang]}
          onChange={(e) => edit({ ...doc, [lang]: e.target.value })}
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          value={doc.email}
          onChange={(e) => edit({ ...doc, email: e.target.value })}
        />
      </label>
      {doc.records.map((r, i) => (
        <section key={r.key}>
          <div className="actions">
            <small>
              0{i + 1} / {r.key}
            </small>
            <button disabled={!i} aria-label="Đưa lên" onClick={() => move(i, -1)}>
              <ArrowUp size={16} />
            </button>
            <button
              disabled={i === doc.records.length - 1}
              aria-label="Đưa xuống"
              onClick={() => move(i, 1)}
            >
              <ArrowDown size={16} />
            </button>
          </div>
          {(['title', 'period', 'summary', 'result'] as const).map((key, n) => (
            <label key={key}>
              {['Đơn vị', 'Thời gian', 'Đóng góp', 'Kết quả'][n]}
              <textarea
                name={key + i}
                rows={key === 'summary' ? 4 : 1}
                value={r[lang][key]}
                onChange={(e) =>
                  edit({
                    ...doc,
                    records: doc.records.map((t) =>
                      t === r ? { ...r, [lang]: { ...r[lang], [key]: e.target.value } } : t,
                    ),
                  })
                }
              />
            </label>
          ))}
        </section>
      ))}
      <label>
        Công nghệ chính
        <textarea
          name="skills"
          rows={3}
          value={doc.skills}
          onChange={(e) => edit({ ...doc, skills: e.target.value })}
        />
      </label>
    </>
  );
}
