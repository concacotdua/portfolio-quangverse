import { chromium } from 'playwright-core';
import { preview } from 'vite';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: process.env.CHROME });
let server;
try {
  if (!process.env.URL) server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const base = process.env.URL || server.resolvedUrls.local[0];
  const site = 'https://mini-quang.vercel.app';
  const paths = (await (await fetch(new URL('sitemap.xml', base))).text()).match(
    /\/(?:en\/)?journal\/(?:[a-z-]+\/)?(?=<)/g,
  );
  assert.equal(paths.length, 8);
  for (const prefix of ['journal', 'en/journal']) {
    const xml = await (await fetch(new URL('/' + prefix + '/feed.xml', base))).text();
    assert.equal(xml.match(/<item>/g)?.length, 3);
  }
  for (const width of [1366, 390, 320, 768, 1100]) {
    const p = await browser.newPage({
      viewport: { width, height: 880 },
      colorScheme: width === 390 ? 'light' : 'dark',
    });
    p.setDefaultTimeout(6000);
    const issues = [];
    p.on('pageerror', (e) => issues.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text().slice(0, 140));
    });
    p.on('request', (r) => {
      if (/three-vendor|\.glb|footprint|quang-poster/.test(r.url())) issues.push(r.url());
    });
    for (const path of paths) {
      if (width !== 1366 && width !== 390 && path.startsWith('/en/')) continue;
      const r = await p.goto(new URL(path, base).href, { waitUntil: 'networkidle' });
      assert(r.ok(), path);
      const raw = await r.text();
      assert(raw.includes('<h1>') && !raw.includes('id="story-background"'));
      assert.equal(new URL(p.url()).pathname, path);
      await p.evaluate(() => document.fonts.ready);
      const lang = path.startsWith('/en/') ? 'en' : 'vi';
      const slug = path.split('/').at(-2);
      assert.equal(await p.locator('html').getAttribute('lang'), lang);
      assert.equal(await p.locator('[rel="canonical"]').getAttribute('href'), site + path);
      assert.equal(await p.locator('[hreflang]').count(), 3);
      const meta = JSON.parse(await p.locator('script[type="application/ld+json"]').textContent());
      assert.equal(meta.url, site + path);
      assert.equal(meta.name, await p.locator('h1').innerText());
      assert.equal(await p.locator('h1').count(), 1);
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('header').scrollWidth <= innerWidth,
        ),
        'overflow ' + width + path,
      );
      if (slug !== 'journal') {
        assert.equal(meta['@type'], 'BlogPosting');
        assert(
          !/Vua Thợ|Vua Tho|IGEO|@gmail|\/Users\/|localhost|ghp_|github_pat_/i.test(
            await p.locator('article').innerText(),
          ),
        );
        const control = p.locator('#sample');
        const initial = await p.locator('output').innerText();
        await control.focus();
        if (slug === 'public-github-feed') await control.selectOption('0');
        else await control.press('ArrowRight');
        assert.notEqual(await p.locator('output').innerText(), initial);
        await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      }
      if (process.env.SHOTS && [390, 1366].includes(width) && lang === 'vi')
        await p.screenshot({ path: '/tmp/qj-' + slug + width + '.png' });
      if (process.env.COVERS && width === 1366) {
        await p.evaluate(() => {
          const plate = document.querySelector('.journal .plate').cloneNode(true);
          const heading = document.querySelector('h1').innerText;
          const tag = document.querySelector('.journal small').textContent;
          const cover = document.createElement('div');
          cover.id = 'social';
          cover.style.cssText =
            'position:fixed;inset:0 auto auto 0;background:#080d14;width:1200px;height:630px;z-index:1000;padding:68px;display:grid;grid-template-columns:1.25fr 1fr;align-items:center;gap:44px;color:#f5f6f7;';
          cover.className = 'journal';
          cover.innerHTML =
            '<div><small style="font-size:20px"></small><h1 style="font-size:58px;margin:28px 0 42px"></h1><p style="font-size:24px">Nguyễn Ngọc Quang</p></div>';
          cover.querySelector('small').textContent = tag;
          cover.querySelector('h1').textContent = heading;
          cover.append(plate);
          document.body.append(cover);
        });
        await p
          .locator('#social')
          .screenshot({ path: 'public/covers/' + slug + '-' + lang + '.png' });
        await p.locator('#social').evaluate((el) => el.remove());
      } else if (!process.env.COVERS && width === 1366) {
        const image = await p.request.get(new URL(new URL(meta.image).pathname, base).href);
        assert(image.ok() && image.headers()['content-type'] === 'image/png');
      }
    }
    await p.locator('[aria-label="Language switcher"] button').first().click();
    await p.waitForURL('**/journal/public-github-feed/');
    await p.waitForLoadState('networkidle');
    await p.keyboard.press('Control+k');
    await p.locator('dialog input').fill('gzip');
    await p.keyboard.press('Enter');
    await p.waitForURL('**/journal/giong-fast-gzip/');
    assert.deepEqual(issues, []);
    console.log(width, 'OK');
    await p.close();
  }
} finally {
  await browser.close();
  await server?.close();
}
