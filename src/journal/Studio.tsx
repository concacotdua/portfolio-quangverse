import { useState, useEffect, useRef } from 'react';
import type { Stage } from './Hidden';
import type { Resume } from './model';
import { ResumeForm } from './ResumeForm';
import {
  ArrowLeft,
  PenLine,
  Plus,
  X,
  LogOut,
  KeyRound,
  Download,
  ArrowUp,
  ArrowDown,
  PanelRight,
  Eye,
} from 'lucide-react';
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
export default function Studio({
  slug,
  close,
  children,
  lang: initialLang,
  resumeMode,
}: Stage & { close: () => void }) {
  const [lang, langTo] = useState(initialLang);
  const [panel, toggle] = useState(false);
  const [resume, setResume] = useState<Resume>();
  const [order, sort] = useState<string[]>();
  const login = useRef<HTMLDialogElement>(null);
  const base = resumeMode ? '/recruiter/' : '/journal/';
  const show = (s: State) => {
    load(s);
    if (resumeMode) setResume(s.resume?.draft);
  };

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
  const dirty = resumeMode
    ? JSON.stringify(resume) !== JSON.stringify(state?.resume?.draft)
    : !!order || (!!doc && JSON.stringify(doc) !== JSON.stringify(row?.draft));
  const save = resumeMode ? 'resumeSave' : order ? 'order' : 'save';
  const publish = resumeMode ? 'resumePublish' : 'publish';
  useEffect(() => {
    if (!state || expired) {
      const d = login.current;
      d?.showModal();
      return () => d?.close();
    }
  }, [state, expired]);

  const ok = () => !dirty || confirm('Rời bài này và bỏ những thay đổi chưa lưu?');
  function open(r?: Row) {
    sort(undefined);
    toggle(true);
    select(r?.id || '');
    edit(r?.draft ?? empty());
    say('');
    ref.current?.scrollTo(0, 0);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  useEffect(() => {
    const ac = new AbortController();
    request({ action: 'list' })
      .then((s) => {
        if (!ac.signal.aborted) {
          show(s);
          const r = s.rows.find((v) => v.draft.slug === slug && !v.deleted);
          if (r && !resumeMode) {
            open(r);
            toggle(false);
          }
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
      if (e.key === 'Escape' && !busy && state && !expired) {
        if (panel) toggle(false);
        else exit();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!busy && (doc || resumeMode || order) && state && !expired) void run(save);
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
      action === publish &&
      !confirm('Đăng công khai? Hãy kiểm tra thông tin nội bộ, các nguồn và cả hai ngôn ngữ.')
    )
      return;
    if (action === 'order' && !confirm('Áp dụng thứ tự này cho danh sách công khai?')) return;
    if (action === 'withdraw' && !confirm('Gỡ bài công khai và giữ bản nháp?')) return;
    if (action === 'trash' && !confirm('Gỡ bài và chuyển vào thùng rác?')) return;
    if (action === 'revert' && !confirm('Thay bản nháp bằng bản đang đăng?')) return;
    if (
      action === 'purge' &&
      prompt('Nhập đường dẫn để xóa vĩnh viễn: ' + target?.draft.slug) !== target?.draft.slug
    )
      return;
    if (action === 'resumeReset' && !confirm('Thay bản nháp bằng hồ sơ đang đăng?')) return;
    wait(true);
    say('');
    try {
      const s = await request({
        action,
        order: action === 'order' ? order : undefined,
        resume: action.startsWith('resume') ? resume : undefined,
        id: target?.id,
        post: ['publish', 'save'].includes(action) ? doc : undefined,
        confirm: action === 'purge' ? target?.draft.slug : undefined,
        version: state?.version,
        password,
      });
      if (action === 'logout') {
        load(undefined);
        edit(undefined);
        if (changed.current) location.assign(base);
        else close();
        return;
      }
      if (action === 'login' && expired) {
        expire(false);
        say('Đã đăng nhập lại. Hãy lưu bản soạn.');
        return;
      }
      if (['publish', 'withdraw', 'trash', 'order', 'resumePublish'].includes(action))
        changed.current = true;
      show(s);
      if (action === 'order') {
        sort(undefined);
        say('Đã cập nhật thứ tự');
        return;
      }
      if (action.startsWith('resume')) {
        say(
          action === 'resumeSave'
            ? 'Đã lưu nháp'
            : action === 'resumeReset'
              ? 'Đã hoàn tác'
              : 'Đã đăng',
        );
        return;
      }
      if (action === 'login') {
        const r = s.rows.find((v) => v.draft.slug === slug && !v.deleted);
        if (r && !resumeMode) {
          open(r);
          toggle(false);
        }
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
        sort(undefined);
        toggle(true);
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
              ? resumeMode
                ? 'Kiểm tra tên, email và nội dung hồ sơ ở cả hai ngôn ngữ.'
                : 'Kiểm tra tiêu đề, tóm tắt, chủ đề, nội dung từng mục, nguồn HTTPS và dữ liệu nhạy cảm. Bản Anh có thể bỏ trống toàn bộ.'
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
      if (changed.current) location.assign(base);
      else close();
    }
  };
  const status = (
    <span role="status">{notice || (busy ? 'Đang xử lý…' : dirty ? 'Chưa lưu' : '')}</span>
  );
  if (!state || expired)
    return (
      <>
        <div inert>{children()}</div>
        <dialog
          ref={login}
          className="studio gate"
          onCancel={(e) => {
            e.preventDefault();
            exit();
          }}
        >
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
              <small>Quangverse / {resumeMode ? 'Resume' : 'Journal'}</small>
              <button type="button" aria-label="Đóng" onClick={exit}>
                <X />
              </button>
            </div>
            <KeyRound size={32} />
            <h1>Mở chế độ chỉnh sửa</h1>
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
        </dialog>
      </>
    );
  const all = order ? order.map((key) => state.rows.find((r) => r.id === key)!) : state.rows;
  const visible = all.filter((r) => !r.deleted);
  const rows = all.filter(
    (r) =>
      !!r.deleted === trash &&
      [r.draft.slug, r.draft.vi.title, r.draft.en.title]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function shift(key: string, by: number) {
    const list = visible.map((r) => r.id),
      i = list.indexOf(key);
    list.splice(i + by, 0, ...list.splice(i, 1));
    sort([...list, ...all.filter((r) => r.deleted).map((r) => r.id)]);
    say('');
  }
  function back() {
    if (!ok()) return;
    edit(undefined);
    select('');
    sort(undefined);
    say('');
    find('');
    bin(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function exportJSON() {
    const serialized = JSON.stringify(
      resumeMode
        ? resume
        : (doc ?? {
            version: state?.version,
            posts: all.flatMap((r) => (!r.deleted && r.live ? [r.live] : [])),
          }),
      null,
      2,
    );
    const a = document.createElement('a');
    a.download = (resumeMode ? 'resume' : doc?.slug || 'journal') + '.json';
    a.href = URL.createObjectURL(new Blob([serialized], { type: 'application/json' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function focus(target: Element) {
    if (busy) return;
    if (!resumeMode && !doc) {
      const card = target.closest('.post-link');
      if (card && ok()) {
        const r =
          visible[Array.from(document.querySelectorAll('.inline-page .post-link')).indexOf(card)];
        if (r) open(r);
      }
      return;
    }
    toggle(true);
    requestAnimationFrame(() => {
      const root = ref.current;
      if (!root) return;
      let el: HTMLElement | null | undefined;
      if (resumeMode) {
        const item = target.closest('.record');
        const idx = Array.from(document.querySelectorAll('.inline-page .record')).indexOf(item!);
        const key = item
          ? (target.closest('small')
              ? 'period'
              : target.closest('strong')
                ? 'result'
                : target.closest('p')
                  ? 'summary'
                  : 'title') + idx
          : target.closest('.tools')
            ? 'skills'
            : target.closest('aside')
              ? 'email'
              : target.closest('.eyebrow')
                ? 'role'
                : target.closest('p')
                  ? 'intro'
                  : 'name';
        el = root.querySelector<HTMLElement>('[name="' + key + '"]');
      } else {
        const section = target.closest('section');
        const i = Number(section?.id.split('-')[1]) - 1;
        const block = root.querySelectorAll<HTMLElement>('.paper>section')[i];
        el = block
          ? target.closest('h2')
            ? block.querySelector<HTMLElement>('.subheading')
            : block.querySelectorAll<HTMLElement>('textarea')[
                target.closest('[data-copy="second"]') ? 1 : 0
              ]
          : root.querySelector<HTMLElement>('.post-title');
      }
      el?.focus({ preventScroll: true });
      if (el)
        root.scrollTop +=
          el.getBoundingClientRect().top -
          root.getBoundingClientRect().top -
          Math.max(80, (root.clientHeight - el.clientHeight) / 2);
    });
  }
  const saveButton = (
    <button className="primary" onClick={() => run(save)}>
      {order ? 'Lưu thứ tự' : 'Lưu nháp'}
    </button>
  );
  return (
    <>
      <div
        className={'inline-page' + (panel ? ' split' : '')}
        onClickCapture={(e) => {
          if (!(e.target instanceof Element)) return;
          if (e.target.closest('header,footer,.back,.sources,.experiment,nav')) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          focus(e.target);
        }}
      >
        {children({ lang, resume, article: doc, posts: visible.map((r) => r.draft) })}
      </div>
      <div className="studio inline-controls" lang="vi">
        <fieldset className="dock" disabled={busy}>
          <small>
            <PenLine size={16} />
            {resumeMode ? 'Resume' : 'Journal'}
          </small>
          {doc && (
            <button aria-label="Danh sách" onClick={back}>
              <ArrowLeft size={16} />
              <span>Danh sách</span>
            </button>
          )}
          {!doc && !resumeMode && (
            <button
              className="primary"
              onClick={() => {
                if (ok()) {
                  open();
                  bin(false);
                }
              }}
            >
              <Plus size={15} />
              Viết bài
            </button>
          )}
          <button aria-pressed={panel} onClick={() => toggle(!panel)}>
            {panel ? <Eye size={16} /> : <PanelRight size={16} />}
            {panel ? 'Xem trước' : doc || resumeMode ? 'Chỉnh sửa' : 'Thư viện'}
          </button>
          {(doc || resumeMode || order) && saveButton}
          <button title="Xuất JSON" aria-label="Xuất JSON" onClick={exportJSON}>
            <Download size={16} />
          </button>
          <button
            title="Đăng xuất"
            aria-label="Đăng xuất"
            onClick={() => {
              if (ok()) void run('logout');
            }}
          >
            <LogOut size={16} />
          </button>
          <button title="Đóng" aria-label="Đóng" onClick={exit}>
            <X size={17} />
          </button>
        </fieldset>
        {status}
        {panel && (
          <div
            className="drawer"
            ref={ref}
            onFocusCapture={(event) => {
              const field = event.target;
              if (!field.matches('input,textarea')) return;
              const group = field.closest('.paper>section');
              const idx = Array.from(
                event.currentTarget.querySelectorAll('.paper>section'),
              ).indexOf(group!);
              const target = group
                ? document.querySelectorAll(
                    resumeMode ? '.inline-page .record' : '.inline-page .prose section',
                  )[idx]
                : document.querySelector(
                    resumeMode
                      ? field.getAttribute('name') === 'skills'
                        ? '.inline-page .tools'
                        : '.inline-page .brief-intro'
                      : '.inline-page .headline',
                  );
              if (target) {
                const rect = target.getBoundingClientRect();
                const limit =
                  window.innerWidth < 1040
                    ? event.currentTarget.getBoundingClientRect().top
                    : window.innerHeight - 95;
                if (rect.top < 65 || rect.top > limit - 90)
                  window.scrollBy({ top: rect.top - 85, behavior: 'instant' });
              }
            }}
          >
            <fieldset disabled={busy}>
              <div className="tools">
                <b>{resumeMode ? 'Hồ sơ nhanh' : doc ? 'Soạn bài' : 'Thư viện'}</b>
                {(doc || resumeMode) && (
                  <button className="primary" onClick={() => run(publish)}>
                    {resumeMode || row?.live ? 'Cập nhật' : 'Đăng bài'}
                  </button>
                )}
                <button aria-label="Thu gọn" onClick={() => toggle(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="paper">
                {resumeMode && resume ? (
                  <>
                    <ResumeForm
                      lang={lang}
                      change={langTo}
                      doc={resume}
                      edit={(v) => {
                        say('');
                        setResume(v);
                      }}
                    />
                    <button onClick={() => run('resumeReset')}>Dùng bản đã đăng</button>
                  </>
                ) : doc ? (
                  <>
                    <Composer
                      key={id}
                      lang={lang}
                      langTo={langTo}
                      doc={doc}
                      locked={!!row?.locked}
                      edit={(v) => {
                        say('');
                        edit(v);
                      }}
                    />
                    <div className="actions bottom">
                      {row?.live && (
                        <>
                          <a
                            href={'/journal/' + row.live.slug + '/'}
                            target="_blank"
                            rel="noreferrer"
                          >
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
                  </>
                ) : (
                  <>
                    <input
                      type="search"
                      placeholder="Tìm bài viết…"
                      value={query}
                      onChange={(e) => find(e.target.value)}
                    />
                    <div className="switches">
                      <button aria-pressed={!trash} onClick={() => bin(false)}>
                        Bài viết
                      </button>
                      <button aria-pressed={trash} disabled={!!order} onClick={() => bin(true)}>
                        Thùng rác
                      </button>
                    </div>
                    {rows.length === 0 && <p>Không có bài viết.</p>}
                    {rows.map((r) => (
                      <div key={r.id} className="shelf-item">
                        <button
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
                        {trash ? (
                          <div>
                            <button onClick={() => run('restore', r)}>Khôi phục</button>
                            <button className="danger" onClick={() => run('purge', r)}>
                              Xóa hẳn
                            </button>
                          </div>
                        ) : (
                          <div>
                            <button
                              aria-label="Đưa bài lên"
                              disabled={!!query || visible[0] === r}
                              onClick={() => shift(r.id, -1)}
                            >
                              <ArrowUp size={16} />
                            </button>
                            <button
                              aria-label="Đưa bài xuống"
                              disabled={!!query || visible.at(-1) === r}
                              onClick={() => shift(r.id, 1)}
                            >
                              <ArrowDown size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </fieldset>
          </div>
        )}
      </div>
    </>
  );
}
