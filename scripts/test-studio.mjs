import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { page as render } from '../api/read.mjs';
import { change, validate } from '../server/content.mjs';
import { published } from '../server/store.mjs';

const seed = JSON.parse(await readFile('journal-runtime/seed.json', 'utf8'));
const state = structuredClone(seed);
for (const item of published(state)) validate(item, true);
assert.throws(() => change(state, { version: -1 }), { status: 409 });
assert.throws(
  () => validate({ ...state.rows[0].draft, refs: [['x', 'javascript:alert(1)']] }, true),
  { status: 422 },
);
assert.throws(() => validate({ ...state.rows[0].draft, topic: 'ghp_' + 'x'.repeat(30) }, true), {
  status: 422,
});
const original = state.rows[0];
assert.throws(() => validate({ ...original.live, extra: true }, true), { status: 422 });
assert.throws(
  () =>
    change(state, {
      version: state.version,
      action: 'order',
      order: state.rows.map(() => original.id),
    }),
  { status: 422 },
);
assert.throws(
  () =>
    change(state, {
      version: state.version,
      action: 'resumeSave',
      resume: { ...state.resume.draft, email: 'invalid' },
    }),
  { status: 422 },
);
const edit = structuredClone(original.live);
edit.vi.title = 'draft marker';
change(state, { id: original.id, post: edit, action: 'save', version: state.version });
assert((await render(published(state), { format: 'map' })).includes('/journal/giong-fast-gzip/'));
for (const query of [
  { lang: 'vi', slug: edit.slug },
  { format: 'map' },
  { lang: 'vi', slug: 'feed.xml' },
  { format: 'list' },
]) {
  assert(!(await render(published(state), query)).includes('draft marker'));
}
change(state, { id: original.id, action: 'revert', version: state.version });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
try {
  const base = server.resolvedUrls.local[0];
  for (const width of [1366, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: 890 },
      colorScheme: width === 390 ? 'light' : 'dark',
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes('401')) errors.push(m.text().slice(0, 140));
    });
    let logged = false;
    await p.route('**/api/studio', async (route) => {
      const input = route.request().postDataJSON();
      if (input.action === 'login') logged = true;
      if (!logged) return route.fulfill({ status: 401, json: {} });
      if (input.action === 'logout') logged = false;
      else if (!['list', 'login'].includes(input.action)) change(state, input);
      await route.fulfill({ json: state });
    });
    await p.route('**/journal/**', async (route) => {
      const slug = new URL(route.request().url()).pathname.split('/')[2];
      const body = await render(published(state), { lang: 'vi', slug });
      return route.fulfill({
        body: body ?? '404',
        status: body ? 200 : 404,
        contentType: 'text/html',
      });
    });
    await p.goto(base + 'journal/', { waitUntil: 'networkidle' });
    if (width === 390) await p.locator('h1').click({ clickCount: 5 });
    else await p.keyboard.press('Meta+Shift+e');
    await p.locator('input[type=password]').fill('test');
    await p.locator('button.primary').click();
    const btn = (name) => p.getByRole('button', { name, exact: true });
    await btn('Viết bài').click();
    await p.locator('.post-title').fill('Bài kiểm thử');
    await p.locator('.caption textarea').last().fill('Mô tả ngắn');
    await p.getByPlaceholder('ten-bai-viet').fill('test-' + width);
    await p.getByPlaceholder('Rust / Web').fill('UI / Test');
    await p.locator('.subheading').fill('Một mục');
    await p
      .locator('.writing textarea')
      .fill('**Nội dung**\n\n- Một\n- Hai\n\n</script><script>alert(1)</script>');
    await p.keyboard.press('Control+s');
    await p.getByText('Đã lưu nháp', { exact: true }).waitFor();
    assert.equal(published(state).length, 3);
    await p.screenshot({ path: '/tmp/qst-' + width + '.png' });
    await btn('Xem trước').click();
    assert.equal(await p.locator('.inline-page .prose strong').innerText(), 'Nội dung');
    p.on('dialog', async (d) => {
      assert.notEqual(d.type(), 'alert');
      await d.accept('test-' + width);
    });
    await btn('Chỉnh sửa').click();
    await btn('Đăng bài').click();
    await p.locator('a[href="/journal/test-' + width + '/"]').waitFor();
    assert.equal(published(state).length, 4);
    await p.goto(base + 'journal/test-' + width + '/', { waitUntil: 'networkidle' });
    assert.equal(await p.locator('article h1').innerText(), 'Bài kiểm thử');
    await p.keyboard.press('Control+Shift+e');
    await btn('Chỉnh sửa').click();
    await p.locator('.post-title').fill('Bài đã sửa');
    await btn('Cập nhật').click();
    await p
      .locator('span[role=status]')
      .getByText('Đã đăng')
      .first()
      .waitFor({ timeout: 200 })
      .catch(() => {});
    await btn('Gỡ bài').click();
    await btn('Chuyển vào thùng rác').click();
    await btn('Thùng rác').click();
    await btn('Khôi phục').click();
    await btn('Bài viết').click();
    await p.locator('.shelf-item button').filter({ hasText: 'Bài đã sửa' }).click();
    await btn('Chuyển vào thùng rác').click();
    await btn('Thùng rác').click();
    await btn('Xóa hẳn').click();
    await btn('Đăng xuất').click();
    await p.waitForSelector('.studio', { state: 'detached' });
    assert.equal(state.rows.length, 3);
    assert.deepEqual(errors, []);
    console.log(width, 'OK');
    await p.close();
  }
} finally {
  await browser.close();
  await server.close();
}
