import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot } from './github-public.mjs';
const at = '2026-12-01T00:00:00Z';
const user = { id: 126093212, email: 'secret@example.test' };
const repo = {
  full_name: 'concacotdua/open',
  owner: user,
  visibility: 'public',
  private: false,
  pushed_at: at,
  language: 'Rust',
  description: 'secret',
};
const pr = {
  repository_url: 'https://api.github.com/repos/concacotdua/open',
  user,
  number: 42,
  pull_request: { merged_at: at },
  title: 'secret',
};
const release = {
  type: 'ReleaseEvent',
  public: true,
  actor: user,
  repo: { name: repo.full_name },
  payload: { action: 'published', release: { draft: false, body: 'secret' } },
  created_at: at,
};

test('public metadata only, including when GitHub search has stale results', async () => {
  const urls = [];
  const result = await snapshot(async (url, opts) => {
    urls.push(url);
    assert.equal(opts.credentials, 'omit');
    assert.equal(opts.redirect, 'error');
    assert.deepEqual(Object.keys(opts.headers), ['accept', 'user-agent']);
    if (url.includes('/search/'))
      return Response.json({
        items: [
          pr,
          { ...pr, number: 66, repository_url: 'https://api.github.com/repos/org/secret' },
          { ...pr, number: 67, user: { id: 2 } },
          { ...pr, number: 68, pull_request: { merged_at: null } },
        ],
      });
    if (url.includes('/events/'))
      return Response.json([
        release,
        { ...release, public: false },
        { ...release, repo: { name: 'concacotdua/secret' } },
        { ...release, payload: { action: 'published', release: { draft: true } } },
      ]);
    if (url.endsWith('/repos/org/secret'))
      return Response.json({
        ...repo,
        full_name: 'org/secret',
        private: true,
        visibility: 'private',
      });
    return Response.json([
      repo,
      { ...repo, private: true, full_name: 'concacotdua/secret' },
      { ...repo, visibility: 'internal', full_name: 'concacotdua/secret2' },
      { ...repo, visibility: undefined, full_name: 'concacotdua/secret3' },
    ]);
  });
  assert.equal(urls.length, 4);
  assert(urls.every((u) => u.startsWith('https://api.github.com/')));
  assert.doesNotMatch(JSON.stringify(result), /secret|email|title|description|body|owner|token/i);
  assert.deepEqual(result.updates, [{ repo: repo.full_name, language: 'Rust', at }]);
  assert.deepEqual(result.merged, [{ repo: repo.full_name, number: 42, at }]);
  assert.deepEqual(result.releases, [{ repo: repo.full_name, at }]);
});
test('fail closed on rate limits without sending error bodies', async () => {
  const data = await snapshot(async () => new Response('secret', { status: 403 }));
  for (const key of ['merged', 'updates', 'releases']) assert.equal(data[key], null);
});
