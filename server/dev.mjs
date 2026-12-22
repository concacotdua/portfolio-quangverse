import { readFileSync, mkdirSync, renameSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { studioHandler } from './handler.mjs';
import { Problem, parseState } from './schema.mjs';

export function localStore(root, seed) {
  const path = resolve(root, '.studio-local');
  const file = resolve(path, 'journal.json');
  let session = { etag: null, data: null };
  function current() {
    try {
      const raw = readFileSync(file, 'utf8');
      return {
        data: parseState(JSON.parse(raw)),
        etag: createHash('sha256').update(raw).digest('hex'),
      };
    } catch (e) {
      if (e.code !== 'ENOENT') throw e;
      return { data: parseState(seed), etag: null };
    }
  }
  return {
    load: current,
    read: () => session,
    write(name, data, etag) {
      if (name === 'session') {
        session = { etag: randomUUID(), data };
        return;
      }
      const text = JSON.stringify(parseState(data), null, 2) + '\n';
      if (Buffer.byteLength(text) > 3000000) throw new Problem(413);
      mkdirSync(path, { recursive: true, mode: 0o700 });
      const lock = file + '.lock',
        temp = file + '.' + randomUUID();
      try {
        writeFileSync(lock, '', { flag: 'wx', mode: 0o600 });
      } catch {
        throw new Problem(409);
      }
      try {
        if (current().etag !== etag) throw new Problem(409);
        writeFileSync(temp, text, { flag: 'wx', mode: 0o600 });
        renameSync(temp, file);
      } finally {
        rmSync(temp, { force: true });
        rmSync(lock, { force: true });
      }
    },
  };
}
export function mountLocal(server, secret, root = server.config.root) {
  let init;
  const api = () =>
    (init ??= server.ssrLoadModule('/src/journal/runtime.tsx').then(({ seed }) => {
      const db = localStore(root, seed);
      return { db, handle: studioHandler(db, secret || '') };
    }));
  server.middlewares.use(async (req, res, next) => {
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
      if (decodeURIComponent(url.pathname).toLowerCase().includes('.studio-local')) {
        res.statusCode = 404;
        return res.end();
      }
    } catch {
      res.statusCode = 400;
      return res.end();
    }
    if (!['/api/studio', '/api/read'].includes(url.pathname)) return next();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    try {
      const { db, handle } = await api();
      if (url.pathname === '/api/read') {
        const { data } = db.load();
        const docs = data.rows.filter((r) => !r.deleted && r.live).map((r) => r.live);
        const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'vi';
        const posts = docs.filter((d) => d[lang].title);
        const format = url.searchParams.get('format');
        return res.end(
          JSON.stringify(
            format === 'resume'
              ? data.resume.live
              : format === 'list'
                ? docs
                : { posts, article: posts.find((d) => d.slug === url.searchParams.get('slug')) },
          ),
        );
      }
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 500000) throw new Problem(413);
        chunks.push(chunk);
      }
      req.body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
      await handle(req, res);
    } catch (e) {
      res.statusCode = e instanceof Problem ? e.status : 400;
      res.end('{}');
    }
  });
}
