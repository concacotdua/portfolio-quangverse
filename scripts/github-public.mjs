// Fixed anonymous endpoints only. Never forward request headers, tokens or user input.
const owner = 'concacotdua';
const ownerId = 126093212;
const pathPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+$/;
const validRepo = (name) =>
  typeof name === 'string' && pathPattern.test(name) && !/\/\.{1,2}$/.test(name);
const date = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value) &&
  Number.isFinite(Date.parse(value));
const publicRepo = (r) =>
  r?.private === false && r.visibility === 'public' && validRepo(r.full_name);
const recent = (items) => items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4);

export async function snapshot(request = fetch) {
  const signal = AbortSignal.timeout(6500);
  async function get(path) {
    const res = await request('https://api.github.com/' + path, {
      signal,
      redirect: 'error',
      credentials: 'omit',
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'Quangverse-public-activity',
      },
    });
    if (!res.ok) throw Error('GitHub unavailable');
    return res.json();
  }
  const [repos, search, events] = await Promise.all([
    get('users/' + owner + '/repos?type=owner&sort=pushed&per_page=50').catch(() => null),
    get(
      'search/issues?q=author%3A' +
        owner +
        '+is%3Apr+is%3Amerged+is%3Apublic&sort=updated&order=desc&per_page=30',
    ).catch(() => null),
    get('users/' + owner + '/events/public?per_page=100').catch(() => null),
  ]);
  const owned = Array.isArray(repos)
    ? repos.filter(
        (r) =>
          publicRepo(r) &&
          r.owner?.id === ownerId &&
          r.full_name.startsWith(owner + '/') &&
          !r.fork &&
          !r.archived,
      )
    : null;
  const updates = owned
    ? recent(
        owned
          .filter((r) => date(r.pushed_at))
          .map((r) => ({
            repo: r.full_name,
            at: r.pushed_at,
            language:
              typeof r.language === 'string' && /^[\w .+#-]{1,24}$/.test(r.language)
                ? r.language
                : null,
          })),
      )
    : null;
  const candidates = [];
  if (Array.isArray(search?.items)) {
    for (const item of search.items) {
      const prefix = 'https://api.github.com/repos/';
      if (typeof item?.repository_url !== 'string' || !item.repository_url.startsWith(prefix))
        continue;
      const repo = item.repository_url.slice(prefix.length);
      if (
        !validRepo(repo) ||
        item.user?.id !== ownerId ||
        !date(item.pull_request?.merged_at) ||
        !Number.isSafeInteger(item.number) ||
        item.number < 1
      )
        continue;
      candidates.push({ repo, number: item.number, at: item.pull_request.merged_at });
    }
  }
  // Reconfirm public visibility even for results from GitHub's search index.
  const pulls = recent(candidates);
  const verified = new Set((owned ?? []).map((r) => r.full_name));
  const excluded = new Set(
    (Array.isArray(repos) ? repos : []).filter((r) => !publicRepo(r)).map((r) => r?.full_name),
  );
  await Promise.all(
    [...new Set(pulls.map((p) => p.repo))]
      .filter((repo) => !verified.has(repo) && !excluded.has(repo))
      .map(async (repo) => {
        const r = await get('repos/' + repo).catch(() => null);
        if (publicRepo(r) && r.full_name === repo) verified.add(repo);
      }),
  );
  const merged = Array.isArray(search?.items)
    ? pulls.filter((p) => verified.has(p.repo) && !excluded.has(p.repo))
    : null;
  const releases =
    Array.isArray(events) && owned
      ? recent(
          events
            .filter(
              (e) =>
                e?.type === 'ReleaseEvent' &&
                e.public === true &&
                e.actor?.id === ownerId &&
                e.payload?.action === 'published' &&
                e.payload.release?.draft === false &&
                owned.some((r) => r.full_name === e.repo?.name) &&
                date(e.created_at),
            )
            .map((e) => ({ repo: e.repo.name, at: e.created_at })),
        )
      : null;
  return { updates, merged, releases, checkedAt: new Date().toISOString() };
}
