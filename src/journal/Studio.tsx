import { useState, useEffect, useRef } from 'react';
import { PenLine, Plus, X, LogOut, KeyRound } from 'lucide-react';
import type { State, Row, DocumentPost, Copy } from './model';
import { Composer } from './Composer';
import './studio.css';

function empty(): DocumentPost {
  const copy = (): Copy => ({ title: '', summary: '', sections: [['', '', '']] });
  return {
    slug: '',
    date: new Date().toISOString().slice(0, 10),
    art: 0,
    topic: '',
    vi: copy(),
    en: copy(),
    refs: [],
  };
}
async function request(input: object): Promise<State> {
  const res = await fetch('/api/studio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Journal': '1' },
    body: JSON.stringify(input),
    cache: 'no-store',
  });
  if (!res.ok) throw res.status;
  return res.json();
}
export default function Studio({ slug, close }: { slug: string; close: () => void }) {
  const [state, load] = useState<State>();
  const [id, select] = useState('');
  const [doc, edit] = useState<DocumentPost>();
  const [notice, say] = useState('');
  const [busy, wait] = useState(true);
  const [expired, expire] = useState(false);
  const changed = useRef(false);
  const [query, find] = useState('');
  const [trash, bin] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const row = state?.rows.find((r) => r.id === id);
  const dirty = !!doc && JSON.stringify(doc) !== JSON.stringify(row?.draft);
  const ok = () => !dirty || confirm('Rời bài này và bỏ những thay đổi chưa lưu?');
  function open(r?: Row) {
    select(r?.id || '');
    edit(r?.draft ?? empty());
    say('');
    ref.current?.scrollTo(0, 0);
  }
  useEffect(() => {
    const ac = new AbortController();
    request({ action: 'list' })
      .then((s) => {
        if (!ac.signal.aborted) {
          load(s);
          const r = s.rows.find((v) => v.draft.slug === slug && !v.deleted);
          if (r) open(r);
        }
      })
      .catch((e) => {
        if (e !== 401) say('Chưa kết nối được với kho bài viết.');
      })
      .finally(() => {
        if (!ac.signal.aborted) wait(false);
      });
    return () => ac.abort();
  }, [slug]);
  useEffect(() => {
    function leave(e: BeforeUnloadEvent) {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    function keys(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy && ok()) exit();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!busy && doc && state && !expired) void run('save');
      }
    }
    window.addEventListener('beforeunload', leave);
    window.addEventListener('keydown', keys);
    return () => {
      window.removeEventListener('beforeunload', leave);
      window.removeEventListener('keydown', keys);
    };
  });
  async function run(action: string, target = row, password?: string) {
    if (busy) return;
    if (['save', 'publish'].includes(action) && !doc?.slug.match(/^[a-z0-9]+(-[a-z0-9]+)*$/)) {
      say('Đặt đường dẫn dạng ten-bai-viet trước khi lưu.');
      return;
    }
    if (
      action === 'publish' &&
      !confirm('Đăng công khai? Hãy kiểm tra thông tin nội bộ, các nguồn và cả hai ngôn ngữ.')
    )
      return;
    if (action === 'withdraw' && !confirm('Gỡ bài công khai và giữ bản nháp?')) return;
    if (action === 'trash' && !confirm('Gỡ bài và chuyển vào thùng rác?')) return;
    if (action === 'revert' && !confirm('Thay bản nháp bằng bản đang đăng?')) return;
    if (
      action === 'purge' &&
      prompt('Nhập đường dẫn để xóa vĩnh viễn: ' + target?.draft.slug) !== target?.draft.slug
    )
      return;
    wait(true);
    say('');
    try {
      const s = await request({
        action,
        id: target?.id,
        post: ['publish', 'save'].includes(action) ? doc : undefined,
        confirm: action === 'purge' ? target?.draft.slug : undefined,
        version: state?.version,
        password,
      });
      if (action === 'logout') {
        load(undefined);
        edit(undefined);
        if (changed.current) location.assign('/journal/');
        else close();
        return;
      }
      if (action === 'login' && expired) {
        expire(false);
        say('Đã đăng nhập lại. Hãy lưu bản soạn.');
        return;
      }
      if (['publish', 'withdraw', 'trash'].includes(action)) changed.current = true;
      load(s);
      if (action === 'login') {
        const r = s.rows.find((v) => v.draft.slug === slug && !v.deleted);
        if (r) open(r);
        return;
      }
      if (
        action === 'save' ||
        action === 'publish' ||
        action === 'revert' ||
        action === 'withdraw'
      ) {
        const r = s.rows.find((v) => v.id === (s.selected || id));
        edit(r?.draft);
        select(r?.id || '');
      } else {
        edit(undefined);
        select('');
      }
      say(
        (
          {
            save: 'Đã lưu nháp',
            publish: 'Đã đăng',
            restore: 'Đã khôi phục bản nháp',
            trash: 'Đã chuyển vào thùng rác',
            purge: 'Đã xóa',
            withdraw: 'Đã gỡ',
            revert: 'Đã hoàn tác',
          } as Record<string, string>
        )[action],
      );
    } catch (e) {
      if (e === 401 && state) expire(true);
      say(
        e === 401
          ? action === 'login'
            ? 'Mật khẩu chưa đúng.'
            : 'Phiên đã hết hạn. Đăng nhập lại để giữ bản soạn.'
          : e === 409
            ? 'Đường dẫn đã tồn tại hoặc bài đã đổi ở tab khác. Sao chép bản soạn trước khi tải lại.'
            : e === 422
              ? 'Kiểm tra tiêu đề, tóm tắt, chủ đề, nội dung từng mục, nguồn HTTPS và dữ liệu nhạy cảm. Bản Anh có thể bỏ trống toàn bộ.'
              : e === 429
                ? 'Đợi một phút rồi thử lại.'
                : e === 413
                  ? 'Bài viết quá dài.'
                  : 'Chưa lưu được. Hãy kiểm tra kết nối rồi thử lại.',
      );
    } finally {
      wait(false);
    }
  }
  const exit = () => {
    if (ok()) {
      if (changed.current) location.assign('/journal/');
      else close();
    }
  };
  const status = (
    <span role="status">{notice || (busy ? 'Đang xử lý…' : dirty ? 'Chưa lưu' : '')}</span>
  );
  const rows =
    state?.rows.filter(
      (r) =>
        !!r.deleted === trash &&
        [r.draft.slug, r.draft.vi.title, r.draft.en.title]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase()),
    ) ?? [];
  return (
    <div className="studio" lang="vi" ref={ref}>
      {!state || expired ? (
        <form
          className="unlock"
          onSubmit={(e) => {
            e.preventDefault();
            const pass = e.currentTarget.elements.namedItem('password') as HTMLInputElement;
            void run('login', undefined, pass.value);
            pass.value = '';
          }}
        >
          <div className="actions">
            <small>Quangverse / Journal</small>
            <button type="button" aria-label="Đóng" onClick={exit}>
              <X />
            </button>
          </div>
          <KeyRound size={32} />
          <h1>Phòng viết</h1>
          <label>
            Mật khẩu
            <input
              autoFocus
              required
              name="password"
              type="password"
              autoComplete="current-password"
            />
          </label>
          {status}
          <button className="primary" disabled={busy}>
            Mở trình biên tập
          </button>
        </form>
      ) : (
        <>
          <div className="bar">
            <b>
              <PenLine size={18} /> Journal Studio
            </b>
            <button
              disabled={busy}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              onClick={() => {
                if (ok()) void run('logout');
              }}
            >
              <LogOut size={18} />
            </button>
            <button disabled={busy} title="Đóng" aria-label="Đóng" onClick={exit}>
              <X size={19} />
            </button>
          </div>
          <fieldset disabled={busy} className="desk">
            <aside className={doc ? 'shelf editing' : 'shelf'}>
              <button
                className="primary"
                onClick={() => {
                  if (ok()) {
                    open();
                    bin(false);
                  }
                }}
              >
                <Plus size={16} /> Viết bài
              </button>
              <input
                type="search"
                placeholder="Tìm bài viết…"
                value={query}
                onChange={(e) => find(e.target.value)}
              />
              <div className="switches">
                <button
                  aria-pressed={!trash}
                  onClick={() => {
                    if (ok()) {
                      bin(false);
                      edit(undefined);
                    }
                  }}
                >
                  Bài viết
                </button>
                <button
                  aria-pressed={trash}
                  onClick={() => {
                    if (ok()) {
                      bin(true);
                      edit(undefined);
                    }
                  }}
                >
                  Thùng rác
                </button>
              </div>
              {!doc && status}
              {rows.length === 0 && <p>Không có bài viết.</p>}
              {rows.map((r) => (
                <div key={r.id} className="shelf-item">
                  <button
                    aria-current={r.id === id}
                    disabled={trash}
                    onClick={() => {
                      if (ok()) open(r);
                    }}
                  >
                    <small>
                      {r.deleted
                        ? 'Đã gỡ'
                        : r.live
                          ? JSON.stringify(r.live) === JSON.stringify(r.draft)
                            ? 'Đã đăng'
                            : 'Có bản sửa'
                          : 'Bản nháp'}
                    </small>
                    {r.draft.vi.title || r.draft.slug}
                  </button>
                  {trash && (
                    <div>
                      <button onClick={() => run('restore', r)}>Khôi phục</button>
                      <button className="danger" onClick={() => run('purge', r)}>
                        Xóa hẳn
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </aside>
            {doc ? (
              <div className="paper">
                <div className="tools">
                  <button
                    onClick={() => {
                      if (ok()) {
                        edit(undefined);
                        select('');
                        say('');
                      }
                    }}
                  >
                    ← Danh sách
                  </button>
                  {status}
                  <button onClick={() => run('save')}>Lưu nháp</button>
                  <button className="primary" onClick={() => run('publish')}>
                    {row?.live ? 'Cập nhật' : 'Đăng bài'}
                  </button>
                </div>
                <Composer
                  key={id}
                  doc={doc}
                  locked={!!row?.locked}
                  edit={(d) => {
                    say('');
                    edit(d);
                  }}
                />
                <div className="actions bottom">
                  {row?.live && (
                    <>
                      <a href={'/journal/' + row.live.slug + '/'} target="_blank" rel="noreferrer">
                        Xem bài ↗
                      </a>
                      <button onClick={() => run('revert')}>Dùng bản đã đăng</button>
                      <button onClick={() => run('withdraw')}>Gỡ bài</button>
                    </>
                  )}
                  {row && (
                    <button className="danger" onClick={() => run('trash')}>
                      Chuyển vào thùng rác
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="blank">
                <small>Engineering Journal</small>
                <h1>Phòng viết</h1>
                <p>Chọn một bài từ thư viện hoặc bắt đầu bản nháp mới.</p>
                <p>⌘ / Ctrl + S để lưu nháp · Esc để thoát</p>
              </div>
            )}
          </fieldset>
        </>
      )}
    </div>
  );
}
