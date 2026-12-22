import { chromium } from 'playwright-core';
import { preview } from 'vite';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: process.env.CHROME });
let server;
try {
  if (!process.env.URL) server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const base = process.env.URL || server.resolvedUrls.local[0];
  for (const width of [390, 1366, 320, 400, 768, 1100, 1280]) {
    const p = await browser.newPage({
      viewport: { width, height: 820 },
      colorScheme: width === 390 ? 'light' : 'dark',
      reducedMotion: 'reduce',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    let requests = 0;
    p.on('request', (r) => {
      if (r.url().includes('/api/footprint')) requests++;
      assert(!r.url().includes('api.github.com/'));
    });
    await p.goto(base);
    await p.waitForSelector('#github');
    await p.evaluate(() => document.fonts.ready);
    assert.equal(requests, 0);
    assert(
      await p.evaluate(() => document.querySelector('header').scrollWidth <= innerWidth),
      'overflow ' + width,
    );
    assert.equal(await p.locator('header a[href*="recruiter"]').count(), 0);
    await p.keyboard.press('Control+k');
    await p.getByRole('combobox').fill('hoat dong');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#github .git-row', { timeout: 13000 });
    assert(
      await p.evaluate(
        () => document.querySelector('#github').getBoundingClientRect().top < innerHeight,
      ),
    );
    if (process.env.SHOTS) await p.screenshot({ path: '/tmp/mq-foot' + width + '.png' });
    await p.locator('.git-filters button').nth(1).click();
    await p.waitForSelector('.git-row[href*="/pull/"]', { timeout: 3000 });
    await p.locator('.git-filters button').last().click();
    const root = p.locator('html');
    const initial = await root.getAttribute('data-theme');
    const checkLinks = async () => {
      const links = p.locator('.git-note a');
      assert.equal(await links.count(), 2);
      for (const link of await links.all()) {
        assert.equal(await link.evaluate((a) => getComputedStyle(a).textDecorationLine), 'underline');
      }
    };
    await checkLinks();
    await p.locator('.theme-trigger').click();
    await checkLinks();
    assert.equal(await root.getAttribute('data-theme'), initial === 'dark' ? 'light' : 'dark');
    assert.equal(await p.locator('#theme-options').count(), 0);
    assert.equal(requests, 1);
    assert.deepEqual(errors, []);
    console.log(width, 'OK');
    await p.close();
  }
} finally {
  await browser.close();
  await server?.close();
}
