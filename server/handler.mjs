import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { Problem, parseState } from './schema.mjs';
import { change } from './content.mjs';
const hash = (s) => createHash('sha256').update(s).digest('hex');
const equal = (a, b) =>
  typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

const ttl = 60 * 60 * 4;
export function studioHandler({ load, read, write }, localHash) {
  const local = localHash !== undefined;
  const cookie = local ? 'qjournal_dev' : '__Host-qjournal';
  let attempts = 0,
    reset = 0;
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private,no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'application/json');
    const done = (status, data = {}) => {
      res.statusCode = status;
      res.end(JSON.stringify(data));
    };
    const set = (value) =>
      res.setHeader(
        'Set-Cookie',
        cookie +
          '=' +
          value +
          (local
            ? '; HttpOnly; SameSite=Strict; Path=/; Max-Age='
            : '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=') +
          (value ? ttl : 0),
      );
    try {
      if (
        req.method !== 'POST' ||
        (local
          ? !/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host) ||
            req.headers.origin !== 'http://' + req.headers.host
          : req.headers.origin !== 'https://mini-quang.vercel.app' ||
            req.headers.host !== 'mini-quang.vercel.app') ||
        req.headers['content-type'] !== 'application/json' ||
        req.headers['x-journal'] !== '1'
      )
        return done(403);
      const secret = local ? localHash : process.env.JOURNAL_PASSWORD_HASH;
      if (
        !secret ||
        !/^[a-f0-9]{64}$/.test(secret) ||
        (!local && !process.env.BLOB_READ_WRITE_TOKEN)
      )
        return done(503);
      if (Number(req.headers['content-length']) > 500000) return done(413);
      const input = req.body;
      if (input?.action === 'login') {
        if (Date.now() > reset) {
          attempts = 0;
          reset = Date.now() + 60000;
        }
        if (attempts >= 10) return done(429);
        if (typeof input.password !== 'string' || !equal(hash(input.password), secret)) {
          attempts++;
          return done(401);
        }
        const token = randomBytes(32).toString('hex');
        const previous = await read('session');
        await write(
          'session',
          { digest: hash(token + secret), until: Date.now() + ttl * 1000 },
          previous.etag,
        );
        set(token);
        attempts = 0;
      } else {
        const token = req.headers.cookie
          ?.split(/;\s*/)
          .find((v) => v.startsWith(cookie + '='))
          ?.slice(cookie.length + 1);
        if (!token) return done(401);
        const auth = await read('session');
        if (
          !auth.data ||
          auth.data.until <= Date.now() ||
          !equal(hash(token + secret), auth.data.digest)
        )
          return done(401);
        if (input?.action === 'logout') {
          await write('session', { until: 0 }, auth.etag);
          set('');
          return done(200);
        }
      }
      const { data, etag } = await load();
      if (!['login', 'list'].includes(input?.action)) {
        change(data, input);
        await write('journal', parseState(data), etag);
      }
      return done(200, data);
    } catch (e) {
      return done(e instanceof Problem ? e.status : 503);
    }
  };
}
