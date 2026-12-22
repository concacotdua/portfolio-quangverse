import { Problem } from './store.mjs';
const ensure = (value) => {
  if (!value) throw new Problem(422);
};
function field(value, max, required = false) {
  ensure(typeof value === 'string' && value.length <= max && (!required || value.trim()));
  return value.trim();
}
export function validate(raw, publish) {
  ensure(raw && typeof raw === 'object');
  const slug = field(raw.slug, 84, true);
  ensure(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug));
  const date = field(raw.date, 10);
  ensure(
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date)) &&
      new Date(date).toISOString().startsWith(date),
  );
  ensure([0, 1, 2].includes(raw.art));
  const post = { slug, date, topic: field(raw.topic, 60, publish), art: raw.art };
  for (const lang of ['vi', 'en']) {
    const entry = raw[lang];
    ensure(Array.isArray(entry?.sections) && entry.sections.length <= 40);
    const required =
      publish &&
      (lang === 'vi' ||
        entry.title ||
        entry.summary ||
        entry.sections.some((s) => s?.some?.((x) => x)));
    const sections = entry.sections.map((s) => {
      ensure(Array.isArray(s) && s.length === 3);
      return [field(s[0], 180, required), field(s[1], 16000, required), field(s[2], 16000)];
    });
    if (required) ensure(sections.length > 0);
    post[lang] = {
      title: field(entry.title, 160, required),
      summary: field(entry.summary, 360, required),
      sections,
    };
  }
  ensure(Array.isArray(raw.refs) && raw.refs.length <= 20);
  post.refs = raw.refs.map((ref) => {
    ensure(Array.isArray(ref) && ref.length === 2);
    const href = field(ref[1], 1000, publish);
    if (href) {
      let u;
      try {
        u = new URL(href, 'https://mini-quang.vercel.app');
      } catch {
        throw new Problem(422);
      }
      ensure(
        u.protocol === 'https:' &&
          !u.username &&
          !u.password &&
          /^(https:\/\/|\/(?!\/))/.test(href) &&
          !/[\\\s]/.test(href),
      );
    }
    return [field(ref[0], 120, publish), href];
  });
  if (publish)
    ensure(
      !/(?:-----BEGIN [A-Z ]*PRIVATE KEY|github_pat_|gh[pousr]_[a-z0-9]{20}|(?:sk-|AKIA)[a-z0-9]{16}|\/Users\/[^/]+\/)/i.test(
        JSON.stringify(post),
      ),
    );
  return post;
}
export function change(state, input) {
  if (!input || state.version !== input.version) throw new Problem(409);
  const { action, id } = input;
  const row = state.rows.find((r) => r.id === id);
  if (action === 'save' || action === 'publish') {
    const doc = validate(input.post, action === 'publish');
    if (state.rows.some((r) => r !== row && r.draft.slug === doc.slug)) throw new Problem(409);
    if (!row && id) throw new Problem(404);
    if (row?.deleted || (row?.locked && doc.slug !== row.draft.slug)) throw new Problem(409);
    const target = row ?? { id: crypto.randomUUID(), live: null };
    target.draft = doc;
    if (action === 'publish') {
      target.live = doc;
      target.locked = true;
    }
    if (!row) state.rows.unshift(target);
    state.selected = target.id;
  } else {
    if (!row) throw new Problem(404);
    if (action === 'trash' && !row.deleted) {
      row.deleted = true;
      row.live = null;
    } else if (action === 'restore' && row.deleted) {
      row.deleted = false;
    } else if (action === 'purge' && row.deleted && input.confirm === row.draft.slug) {
      state.rows = state.rows.filter((r) => r !== row);
    } else if (action === 'withdraw' && row.live) {
      row.live = null;
    } else if (action === 'revert' && row.live) {
      row.draft = row.live;
    } else throw new Problem(422);
    state.selected = null;
  }
  state.version++;
  return state;
}
