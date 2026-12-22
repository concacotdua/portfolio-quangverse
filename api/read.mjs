import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { load, published } from '../server/store.mjs';
import { publishJournal } from '../scripts/journal.mjs';
const summary = ({ title, summary }) => ({ title, summary });
export async function page(docs, { lang, slug, format }) {
  const posts = docs.map(({ slug, date, topic, art, vi, en }) => ({
    slug,
    date,
    topic,
    art,
    vi: summary(vi),
    en: summary(en),
  }));
  if (format === 'list') return JSON.stringify(posts);
  const shell = JSON.parse(await readFile('journal-runtime/shell.json', 'utf8'));
  const runtime = await import(pathToFileURL(resolve('journal-runtime/entry.mjs')).href);
  const request =
    format === 'map'
      ? '/sitemap.xml'
      : runtime.journalPath(lang) + (slug === 'feed.xml' ? slug : slug ? slug + '/' : '');
  return publishJournal({
    ...shell,
    index: { ...runtime, posts },
    request,
    render: ({ lang, slug }) => {
      const data = {
        posts: posts.filter((p) => p[lang].title),
        article: docs.find((p) => p.slug === slug),
      };
      const payload = JSON.stringify(data).replaceAll('<', '\\u003c');
      return (
        runtime.render(lang, slug, data) +
        '<script id="journal-data" type="application/json">' +
        payload +
        '</script>'
      );
    },
  });
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'public,max-age=0,must-revalidate');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.statusCode = 405;
    return res.end();
  }
  try {
    const { slug = '', lang = 'vi', format = 'html' } = req.query;
    if (
      !['vi', 'en'].includes(lang) ||
      !['map', 'list', 'html'].includes(format) ||
      typeof slug !== 'string' ||
      slug.length > 84 ||
      (slug && slug !== 'feed.xml' && !/^[a-z0-9-]+$/.test(slug))
    ) {
      res.statusCode = 404;
      return res.end();
    }
    const { data } = await load();
    const text = await page(published(data), { lang, slug, format });
    if (!text) {
      res.statusCode = 404;
      return res.end('Not found');
    }
    const type =
      format === 'list'
        ? 'application/json'
        : format === 'map' || slug === 'feed.xml'
          ? 'application/xml'
          : 'text/html';
    res.setHeader('Content-Type', type + '; charset=utf-8');
    res.end(text);
  } catch (e) {
    console.error('Journal render unavailable', e.name, e.code);
    res.statusCode = 503;
    res.end('Journal unavailable');
  }
}
