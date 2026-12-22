import { Problem, validate, validateResume, orderIds } from './schema.mjs';
export { validate };
export function change(state, input) {
  if (!input || state.version !== input.version) throw new Problem(409);
  const { action, id } = input;
  const row = state.rows.find((r) => r.id === id);
  if (action === 'resumeSave' || action === 'resumePublish' || action === 'resumeReset') {
    const next = action === 'resumeReset' ? state.resume.live : validateResume(input.resume);
    state.resume.draft = next;
    if (action === 'resumePublish') state.resume.live = next;
  } else if (action === 'order') {
    const order = orderIds(input.order);
    const rows = new Map(state.rows.map((r) => [r.id, r]));
    if (
      order.length !== rows.size ||
      new Set(order).size !== rows.size ||
      order.some((i) => !rows.has(i))
    )
      throw new Problem(422);
    state.rows = order.map((i) => rows.get(i));
  } else if (action === 'save' || action === 'publish') {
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
