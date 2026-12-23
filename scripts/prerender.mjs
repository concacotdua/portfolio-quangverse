import { parseState } from '../server/schema.mjs';
import { publishJournal } from './journal.mjs';
// Match Vite's production JSX runtime when loading external React modules.
process.env.NODE_ENV = 'production';
const { createElement, StrictMode } = await import('react');
const { prerender } = await import('react-dom/static');
import { build } from 'vite';
import { mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

// Render the same components used by the client. Keep this transient bundle out of dist.
const dir = await mkdtemp(resolve('node_modules/.portfolio-ssr-'));
try {
  const result = await build({
    configFile: false,
    logLevel: 'error',
    publicDir: false,
    esbuild: { jsx: 'automatic' },
    build: { ssr: 'src/App.tsx', outDir: dir, minify: false },
  });
  const entry = result.output.find((c) => c.isEntry);
  const { default: App, loadIndex } = await import(pathToFileURL(resolve(dir, entry.fileName)));
  const { prelude } = await prerender(createElement(StrictMode, null, createElement(App)), {
    onError(error) {
      throw error;
    },
  });
  const markup = await new Response(prelude).text();
  const page = await readFile('dist/index.html', 'utf8');
  // Single-page portfolio. Ship the entry styles with the HTML so the hero
  // paints without an additional round trip. Lazy section styles stay split.
  const link = page.match(/<link rel="stylesheet"[^>]+href="(\/assets\/index-[^"]+\.css)"[^>]*>/);
  assert(link, 'Missing Vite entry stylesheet');
  const css = await readFile('dist' + link[1], 'utf8');
  const html = page.replace(link[0], () => '<style>' + css + '</style>');
  assert(html.includes('<div id="root"></div>'));
  assert.equal(markup.match(/<h1\b/g)?.length, 1);
  for (const section of ['top', 'experience', 'projects', 'skills', 'contact'])
    assert(markup.includes('id="' + section + '"'));
  await writeFile(
    'dist/index.html',
    html.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>'),
  );
  // Ship readable case studies even before hydration, without requesting the 3D poster.
  const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
  const reader = manifest['src/reader/Reader.tsx'];
  const styles = (reader.css ?? [])
    .map((file) => '<link rel="stylesheet" href="/' + file + '">')
    .join('');
  const views = {
    recruiter: 'Hồ sơ nhanh',
    vuatho: 'Vua Thợ Business',
    igeo: 'IGEO · Web GIS',
    giong: 'Gióng Runtime',
  };
  for (const [view, title] of Object.entries(views)) {
    const result = await prerender(createElement(App, { view }), {
      onError(error) {
        throw error;
      },
    });
    const body = await new Response(result.prelude).text();
    assert(body.includes('<h1') && !body.includes('story-background'));
    const doc = html
      .replace(/<title>.*?<\/title>/, '<title>' + title + ' · Nguyễn Ngọc Quang</title>')
      .replaceAll('https://mini-quang.vercel.app/"', 'https://mini-quang.vercel.app/' + view + '/"')
      .replace(/<link rel="preload" as="image"[^>]+>/, styles)
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
    if (process.env.VERCEL && view === 'recruiter') continue;
    await mkdir('dist/' + view, { recursive: true });
    await writeFile('dist/' + view + '/index.html', doc);
  }
  const outDir = resolve('journal-runtime');
  const { build: bundle } = await import('esbuild');
  await mkdir(outDir, { recursive: true });
  await bundle({
    entryPoints: ['src/journal/runtime.tsx'],
    outfile: outDir + '/entry.mjs',
    platform: 'node',
    format: 'esm',
    bundle: true,
    jsx: 'automatic',
    loader: { '.css': 'empty' },
    minify: true,
    define: {
      'import.meta.env.VITE_INDEX_URL': JSON.stringify(process.env.VITE_INDEX_URL || ''),
      'import.meta.env.DEV': 'false',
      'process.env.NODE_ENV': '"production"' },
    banner: {
      js: "import {createRequire} from 'node:module';const require=createRequire(import.meta.url);",
    },
  });
  const { seed } = await import(pathToFileURL(resolve(outDir, 'entry.mjs')));
  await writeFile(outDir + '/seed.json', JSON.stringify(parseState(seed)));
  await writeFile(
    outDir + '/shell.json',
    JSON.stringify({ html, manifest, views: Object.keys(views) }),
  );
  if (process.env.VERCEL) await rm('dist/sitemap.xml', { force: true });
  else
    await publishJournal({
      html,
      manifest,
      index: await loadIndex(),
      views: Object.keys(views),
      render: async (props) => {
        const result = await prerender(createElement(App, props), {
          onError(error) {
            throw error;
          },
        });
        return new Response(result.prelude).text();
      },
    });
} finally {
  await rm(dir, { recursive: true, force: true });
}

// Keep the OFL notices with the subset fonts distributed by Vite.
const fonts = [
  '@fontsource-variable/inter',
  '@fontsource-variable/bricolage-grotesque',
  '@fontsource/ibm-plex-mono',
];
const notices = await Promise.all(
  fonts.map(
    async (font) => font + '\n' + (await readFile('node_modules/' + font + '/LICENSE', 'utf8')),
  ),
);
await writeFile('dist/font-licenses.txt', notices.join('\n\n'));
