import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
const dir = await mkdtemp(join(tmpdir(), 'studio-test-'));
const pw = randomBytes(24).toString('base64url');
process.env.LOCAL_STUDIO_HASH = createHash('sha256').update(pw).digest('hex');
process.env.STUDIO_TEST_DIR = dir;
const s = await createServer({
  mode: 'studio-test',
  server: { host: '127.0.0.1', port: 5398, strictPort: true },
});
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  await s.listen();
  const base = s.resolvedUrls.local[0];
  for (const path of [
    '.studio-local/journal.json',
    '.studio-local/journal.json?raw',
    '%2Estudio-local/journal.json?import',
  ])
    assert.equal((await fetch(base + path)).status, 404);
  const invalid = await fetch(base + 'api/studio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Journal': '1', Origin: base.slice(0, -1) },
    body: JSON.stringify({ action: 'list' }),
  });
  assert.equal(invalid.status, 401);
  const p = await browser.newPage({ viewport: { width: 1366, height: 860 } });
  p.setDefaultTimeout(5500);
  p.on('pageerror', (e) => console.log(e.message.slice(0, 100)));
  p.on('dialog', (d) => d.accept());
  const btn = (name) => p.getByRole('button', { name, exact: true });
  const file = async () =>
    JSON.parse(await readFile(join(dir, '.studio-local/journal.json'), 'utf8'));
  await p.goto(base + 'recruiter/', { waitUntil: 'networkidle' });
  await p.locator('.brief-intro h1').waitFor();
  assert.equal(await p.locator('.studio').count(), 0);
  await p.keyboard.press('Control+Shift+e');
  await p.locator('input[type=password]').fill(pw);
  await p.locator('.gate .primary').click();
  await p.locator('.inline-page h1').click();
  await p.locator('[name=name]').fill('Draft Marker');
  assert.equal(await p.locator('.inline-page h1').innerText(), 'Draft Marker');
  await p.screenshot({ path: '/tmp/inline-resume.png' });
  await p.keyboard.press('Control+s');
  await p.getByText('Đã lưu nháp', { exact: true }).first().waitFor();
  assert.equal((await file()).resume.draft.name, 'Draft Marker');
  const read = async () => await (await fetch(base + 'api/read?format=resume')).json();
  assert.notEqual((await read()).name, 'Draft Marker');
  await btn('Cập nhật').click();
  await p.getByText('Đã đăng', { exact: true }).first().waitFor();
  assert.equal((await read()).name, 'Draft Marker');
  await p.setViewportSize({ width: 390, height: 850 });
  await p.goto(base + 'journal/', { waitUntil: 'networkidle' });
  await p.locator('h1').click({ clickCount: 5 });
  await btn('Thư viện').click();
  const first = (await file()).rows[0].id;
  await btn('Đưa bài xuống').first().click();
  await btn('Lưu thứ tự').first().click();
  await p.getByText('Đã cập nhật thứ tự', { exact: true }).first().waitFor();
  assert.equal((await file()).rows[1].id, first);
  await btn('Xem trước').click();
  await p.locator('.inline-page .post-link').first().click();
  await p.locator('.post-title').waitFor();
  await btn('Xem trước').click();
  await p.locator('.prose section h2').nth(1).click();
  await p.waitForFunction(
    () => document.activeElement === document.querySelectorAll('.subheading')[1],
  );
  await p.screenshot({ path: '/tmp/inline-mobile.png' });
  const download = p.waitForEvent('download');
  await btn('Xuất JSON').click();
  assert.equal(
    JSON.parse(await readFile(await (await download).path(), 'utf8')).slug,
    (await file()).rows[0].draft.slug,
  );
  await btn('Đăng xuất').click();
  await p.waitForSelector('.studio', { state: 'detached' });
  console.log('inline resume, public isolation, journal ordering, export OK');
} finally {
  await browser.close();
  await s.close();
  await rm(dir, { recursive: true, force: true });
}
