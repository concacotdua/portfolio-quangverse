import { z } from 'zod';
import defaults from '../src/reader/resume.json' with { type: 'json' };

const text = (len, required = false) =>
  z
    .string()
    .trim()
    .max(len)
    .min(required ? 1 : 0);
const id = text(100, true);
const href = text(1000).refine((v) => {
  if (!v) return true;
  try {
    const u = new URL(v, 'https://mini-quang.vercel.app');
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      /^(https:\/\/|\/(?!\/))/.test(v) &&
      !/[\\\s]/.test(v)
    );
  } catch {
    return false;
  }
});
const copy = z.strictObject({
  title: text(160),
  summary: text(360),
  sections: z.array(z.tuple([text(180), text(16000), text(16000)])).max(40),
});
const draft = z.strictObject({
  slug: z
    .string()
    .max(84)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  date: z.iso.date(),
  topic: text(60),
  art: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  vi: copy,
  en: copy,
  refs: z.array(z.tuple([text(120), href])).max(20),
});
const safe = (v) =>
  !/(?:-----BEGIN [A-Z ]*PRIVATE KEY|github_pat_|gh[pousr]_[a-z0-9]{20}|(?:sk-|AKIA)[a-z0-9]{16}|\/Users\/[^/]+\/)/i.test(
    JSON.stringify(v),
  );
const complete = (c) =>
  !!(c.title && c.summary && c.sections.length && c.sections.every(([title, a]) => title && a));
const live = draft.refine(
  (p) =>
    !!p.topic &&
    complete(p.vi) &&
    (complete(p.en) || !(p.en.title || p.en.summary || p.en.sections.flat().some(Boolean))) &&
    p.refs.every(([name, link]) => name && link) &&
    safe(p),
);
const experience = z.strictObject({
  title: text(100, true),
  period: text(100, true),
  summary: text(1200, true),
  result: text(200, true),
});
const resume = z
  .strictObject({
    name: text(100, true),
    role: text(120, true),
    email: z.email().max(180),
    skills: text(600, true),
    vi: text(1600, true),
    en: text(1600, true),
    records: z
      .array(
        z.strictObject({
          key: z.enum(['vuatho', 'igeo', 'giong']),
          vi: experience,
          en: experience,
        }),
      )
      .length(3)
      .refine((rs) => new Set(rs.map((r) => r.key)).size === 3),
  })
  .refine(safe);
const row = z
  .strictObject({
    id,
    locked: z.boolean().optional(),
    deleted: z.boolean().optional(),
    live: live.nullable(),
    draft,
  })
  .refine((r) => !r.live || (!r.deleted && r.live.slug === r.draft.slug));
const state = z.strictObject({
  version: z.number().int().nonnegative(),
  rows: z
    .array(row)
    .refine(
      (rs) =>
        new Set(rs.map((r) => r.id)).size === rs.length &&
        new Set(rs.map((r) => r.draft.slug)).size === rs.length,
    ),
  selected: id.nullish(),
  resume: z.strictObject({ draft: resume, live: resume }).optional(),
});
export class Problem extends Error {
  constructor(status) {
    super(String(status));
    this.status = status;
  }
}
function parse(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) throw new Problem(422);
  return result.data;
}
export function parseState(input) {
  const s = parse(state, input);
  s.resume ??= { draft: structuredClone(defaults), live: structuredClone(defaults) };
  return s;
}
export const validate = (input, publish) => parse(publish ? live : draft, input);
export const validateResume = (input) => parse(resume, input);
export const orderIds = (input) => parse(z.array(id), input);
