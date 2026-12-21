// Capture actual rendered frames, using CSS pixels so DPR does not change framing.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader'],
});
const temp = mkdtempSync(tmpdir() + '/mq-gallery-');
mkdirSync('docs/gallery', { recursive: true });
const names = ['signature', 'terrain', 'routes', 'chip', 'orbit', 'sunset'];
function gif(name, filter, start = 0) {
  const input =
    'trim=start_frame=' +
    start +
    ',setpts=PTS-STARTPTS,split[p][q];[q]reverse,trim=start_frame=1:end_frame=' +
    (27 - start) +
    ',setpts=PTS-STARTPTS[rev];[p][rev]concat=n=2:v=1:a=0,fps=12,';
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '15',
    '-i',
    temp + '/%02d.png',
    '-filter_complex',
    input +
      filter +
      ',split[a][b];[a]palettegen=max_colors=112:stats_mode=full[pal];[b][pal]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
    '-loop',
    '0',
    'docs/gallery/' + name + '.gif',
  ]);
}
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 850 }, colorScheme: 'dark' });
  await p.goto(process.env.URL || 'http://127.0.0.1:5297/');
  await p.waitForSelector('.journey-stage:not([hidden])');
  await p.waitForSelector('#contact');
  await p.evaluate(() => document.fonts.ready);
  const stops = await p.evaluate(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const s = [
      '[data-stop="igeo"]',
      '[data-stop="vuatho"]',
      '#projects',
      '#skills',
      '#contact',
    ].map((sel) => {
      let y = 0;
      for (let el = document.querySelector(sel); el; el = el.offsetParent) y += el.offsetTop;
      return Math.max(1, y - innerHeight * 0.53);
    });
    s[4] = Math.min(s[4], max - 440);
    return [...s, max];
  });
  // Preload all three receiving rigs before capture.
  for (const top of [...stops, 0]) {
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top);
    await p.waitForTimeout(250);
  }
  await p.waitForTimeout(950);
  for (const [i, name] of names.entries()) {
    const clip = { x: 778, y: i ? 144 : 76, width: 570, height: 482 };
    for (let f = 0; f < 28; f++) {
      const u = (1 - Math.cos((f * Math.PI) / 27)) / 2;
      const t = i === 5 ? 0.08 + 0.92 * u : i === 4 ? 0.15 + 0.69 * u : 0.18 + 0.62 * u;
      if (i === 0 && f === 2)
        await p.evaluate(() => document.querySelector('.journey-stage button').click());
      if (i > 0)
        await p.evaluate(
          async (top) => {
            scrollTo({ top, behavior: 'instant' });
            await new Promise((ok) =>
              requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))),
            );
          },
          stops[i - 1] + (stops[i] - stops[i - 1]) * t,
        );
      if (!f) await p.waitForSelector('[data-world="' + name + '"]');
      await p.screenshot({
        clip,
        scale: 'css',
        path: temp + '/' + String(f).padStart(2, '0') + '.png',
      });
    }
    gif(name, 'scale=316:-2:flags=lanczos');
    if (!i) gif('mini-quang', 'crop=482:482:0:0,scale=200:200:flags=lanczos');
    else if (i < 4)
      gif(
        ['', 'kingfisher', 'otter', 'cuttlefish'][i],
        'crop=288:288:0:109,scale=200:200:flags=lanczos',
        11,
      );
    console.log(name);
  }
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
