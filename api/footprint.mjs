import { snapshot } from '../scripts/github-public.mjs';
let cache, pending;
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.statusCode = 405;
    return res.end('{}');
  }
  try {
    if (!cache || Date.now() >= cache.until) {
      pending ??= snapshot().finally(() => {
        pending = undefined;
      });
      const data = await pending;
      if (!data.updates && !data.merged) throw Error();
      cache = { data, until: Date.now() + 600000 };
    }
    res.setHeader(
      'Vercel-CDN-Cache-Control',
      'public, s-maxage=' + Math.max(1, Math.floor((cache.until - Date.now()) / 1000)),
    );
    res.end(JSON.stringify(cache.data));
  } catch {
    res.statusCode = 503;
    res.end('{}');
  }
}
