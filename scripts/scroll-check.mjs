import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader'],
});
let server;
try {
  if (!process.env.URL)
    server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
  const url = process.env.URL || server.resolvedUrls.local[0];
  for (const width of [390, 1366]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      deviceScaleFactor: width === 390 ? 3 : 2,
      colorScheme: width === 390 ? 'light' : 'dark',
    });
    const errors = [],
      models = new Set();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().includes('Failed to load resource'))
        errors.push(m.text().slice(0, 300));
    });
    page.on('response', (r) => {
      if (r.url().endsWith('.glb') && r.ok()) models.add(r.url());
    });
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype;
      let draws = 0;
      window.stats = { peak: 0, foreground: 0, world: 0, uploads: 0 };
      function finish() {
        window.stats.peak = Math.max(window.stats.peak, draws);
        draws = 0;
        requestAnimationFrame(finish);
      }
      requestAnimationFrame(finish);
      for (const key of [
        'drawArrays',
        'drawElements',
        'drawArraysInstanced',
        'drawElementsInstanced',
        'clear',
        'compressedTexImage2D',
        'compressedTexSubImage2D',
      ]) {
        const original = gl[key];
        gl[key] = function (...args) {
          if (key.startsWith('draw')) draws++;
          else if (key === 'clear')
            window.stats[this.canvas.matches('.story-world') ? 'world' : 'foreground']++;
          else window.stats.uploads++;
          return original.apply(this, args);
        };
      }
    });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.journey-stage:not([hidden])');
    await page.waitForSelector('#contact');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(850);
    assert(models.size < 4, 'all companions fetched on first paint');
    const report = await page.evaluate(async () => {
      async function sweep(ms, reverse) {
        const y = document.documentElement.scrollHeight - innerHeight;
        const seen = new Set(),
          deltas = [];
        const before = { ...window.stats };
        let last = performance.now(),
          start = last;
        await new Promise((resolve) => {
          function step(now) {
            const ratio = Math.min(1, Math.max(0, (now - start) / ms));
            window.scrollTo({ top: y * (reverse ? 1 - ratio : ratio), behavior: 'instant' });
            seen.add(document.querySelector('.story-world')?.dataset.world);
            if (now > last) deltas.push(now - last);
            last = now;
            if (ratio < 1) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });
        deltas.sort((a, b) => a - b);
        return {
          seen: [...seen],
          p95: +deltas[Math.floor(0.95 * deltas.length)].toFixed(2),
          over25: deltas.filter((d) => d > 25).length,
          foreground: Math.round(
            ((window.stats.foreground - before.foreground) * 1000) / (last - start),
          ),
          background: Math.round(((window.stats.world - before.world) * 1000) / (last - start)),
        };
      }
      const down = await sweep(6000, false);
      await new Promise((r) => setTimeout(r, 350));
      const up = await sweep(6000, true);
      return { down, up, peak: window.stats.peak, compressedUploads: window.stats.uploads };
    });
    console.log(width, JSON.stringify(report));
    assert.deepEqual(errors, []);
    assert.equal(models.size, 4);
    const worlds = ['signature', 'terrain', 'routes', 'chip', 'orbit', 'sunset'];
    assert.deepEqual(report.down.seen, worlds);
    assert.deepEqual(report.up.seen, worlds.reverse());
    assert(report.peak <= 28 && report.peak >= 23, 'unexpected cast draw count');
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(1500);
    assert(await page.evaluate(() => scrollY > 100));
    // Changing palettes must preserve the current scroll position and stage.
    const trigger = page.locator('.theme-trigger');
    const current = await page.evaluate(() => scrollY);
    const canvas = await page.locator('.story-world').elementHandle();
    const preference = width === 390 ? 'dark' : 'light';
    await trigger.click();
    await page.getByRole('button', { name: width === 390 ? 'Tối' : 'Sáng', exact: true }).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), preference);
    assert.equal(await page.evaluate(() => localStorage.getItem('mq-theme')), preference);
    assert(await canvas.evaluate((el) => el.isConnected));
    assert(Math.abs((await page.evaluate(() => scrollY)) - current) < 3);
    await trigger.click();
    await page.getByRole('button', { name: 'Theo hệ thống', exact: true }).click();
    assert.equal(
      await page.locator('html').getAttribute('data-theme'),
      width === 390 ? 'light' : 'dark',
    );
    await page.mouse.wheel(0, -600);
    await page.waitForTimeout(1500);
    assert(await page.evaluate(() => scrollY < 3));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForSelector('.story-world', { state: 'detached' });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.waitForSelector('.story-world');
    await page.setViewportSize({ width: width === 390 ? 1280 : 375, height: 810 });
    await page.waitForSelector(
      (width === 390 ? '#story-background' : '.journey-stage') + ' .story-world',
    );
    assert.equal(await page.locator('.story-world').count(), 1);
    assert.deepEqual(errors, []);
    console.log('Theme switch, wheel, reduced motion, resize OK');
    await page.close();
  }
} finally {
  await browser.close();
  await server?.close();
}
