import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright-core';
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader'],
});
let server;
try {
  if (!process.env.URL)
    server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
  const origin = process.env.URL || server.resolvedUrls.local[0];
  for (const width of [390, 1440, 320, 768, 1024, 1100, 1220]) {
    const p = await browser.newPage({
      viewport: { width, height: 890 },
      colorScheme: width === 390 ? 'light' : 'dark',
      reducedMotion: 'reduce',
    });
    p.setDefaultTimeout(4200);
    const errors = [],
      assets = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 160));
    });
    p.on('request', (r) => {
      if (/\.glb|three-vendor|quang-poster/.test(r.url())) assets.push(r.url());
    });
    for (const view of ['recruiter', 'vuatho', 'giong', 'igeo']) {
      await p.goto(new URL('/' + view + '/', origin).href, { waitUntil: 'networkidle' });
      if (
        process.env.SHOTS &&
        [320, 390, 1440].includes(width) &&
        ['recruiter', 'vuatho'].includes(view)
      )
        await p.screenshot({ path: '/tmp/mq-' + view + width + '.png' });
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('header').scrollWidth <= innerWidth,
        ),
        'overflow ' + width,
      );
      if (view === 'recruiter') {
        for (const a of await p.locator('aside [download]').all()) {
          const [d] = await Promise.all([p.waitForEvent('download'), a.click()]);
          assert.equal(await d.failure(), null);
          assert(d.suggestedFilename().endsWith('.pdf'));
        }
        await p.keyboard.press('Control+k');
        await p.getByRole('combobox').fill('giong');
        await p.keyboard.press('Enter');
        await p.waitForURL('**/giong/');
        await p.goBack();
      } else {
        const buttons = p.locator('.network button');
        for (const b of await buttons.all()) {
          await b.click();
          assert.equal(await b.getAttribute('aria-pressed'), 'true');
        }
      }
      if (width !== 390 && width !== 1440 && view === 'vuatho') break;
    }
    assert.deepEqual(assets, []);
    await p.locator('[aria-label="Language switcher"] button').last().click();
    await p.getByRole('button', { name: 'Search and commands' }).click();
    await p.getByRole('combobox').fill('theme');
    await p.keyboard.press('Enter');
    await p.waitForSelector('dialog', { state: 'detached' });
    await p.keyboard.press('Meta+k');
    await p.waitForSelector('dialog');
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog', { state: 'detached' });
    if ([390, 1440].includes(width)) {
      await p.goto(origin, { waitUntil: 'networkidle' });
      await p.keyboard.press('Control+k');
      await p.getByRole('combobox').fill('kinh nghiem');
      await p.keyboard.press('Enter');
      await p.waitForFunction(() => scrollY > 150);
      await p.keyboard.press('Control+k');
      await p.getByRole('combobox').fill('tai cv');
      await p.keyboard.press('ArrowDown');
      const [download] = await Promise.all([p.waitForEvent('download'), p.keyboard.press('Enter')]);
      assert.equal(download.suggestedFilename(), 'Quang-Nguyen-EN.pdf');
      assert.equal(await p.locator('header a[href="/recruiter/"]').count(), 0);
      await p.keyboard.press('Control+k');
      await p.getByRole('combobox').fill('ho so nhanh');
      await p.keyboard.press('Enter');
      await p.waitForURL('**/recruiter/');
      await p.locator('header a[href="#top"]').click();
      await p.waitForSelector('#experience');
    }
    assert.deepEqual(errors, []);
    console.log(width, 'OK');
    await p.close();
  }
} finally {
  await browser.close();
  await server?.close();
}
