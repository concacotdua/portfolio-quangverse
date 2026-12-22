import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin = 'https://mini-quang.vercel.app';
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
export async function publishJournal({ html, manifest, index, render, views, request }) {
  const { posts: all, journalPath, intro } = index;
  const urls = ['/', ...views.map((v) => '/' + v + '/')];
  const styles = Object.values(manifest)
    .find((m) => m.name === 'Journal')
    .css.map((file) => '<link rel="stylesheet" href="/' + file + '">')
    .join('');
  const author = { '@type': 'Person', name: 'Nguyễn Ngọc Quang', url: origin + '/' };
  for (const lang of ['vi', 'en']) {
    const posts = all.filter((p) => p[lang].title);
    for (const post of [null, ...posts]) {
      const path = journalPath(lang, post?.slug);
      urls.push(path);
      if (request && request !== path) continue;
      const canonical = origin + path;

      const title = post?.[lang].title ?? 'Engineering Journal';
      const description = post?.[lang].summary ?? intro[lang];
      const image =
        origin +
        '/covers/' +
        (['giong-fast-gzip', 'reversible-scroll', 'public-github-feed'].includes(post?.slug)
          ? post.slug
          : 'journal') +
        '-' +
        lang +
        '.png';
      const data = {
        '@context': 'https://schema.org',
        '@type': post ? 'BlogPosting' : 'CollectionPage',
        url: canonical,
        name: title,
        description,
        image,
        inLanguage: lang,
        author,
        ...(post
          ? {
              headline: title,
              datePublished: post.date,
              mainEntityOfPage: canonical,
              articleSection: post.topic,
            }
          : {
              hasPart: posts.map((p) => ({
                '@type': 'BlogPosting',
                url: origin + journalPath(lang, p.slug),
                headline: p[lang].title,
              })),
            }),
      };
      const links = ['vi', 'en', 'x-default']
        .filter((l) => l !== 'en' || !post || post.en.title)
        .map(
          (l) =>
            '<link rel="alternate" hreflang="' +
            l +
            '" href="' +
            origin +
            journalPath(l === 'en' ? 'en' : 'vi', post?.slug) +
            '">',
        )
        .join('\n');
      const head = [
        '<title>' + escape(title) + ' · Nguyễn Ngọc Quang</title>',
        '<meta name="description" content="' + escape(description) + '">',
        '<meta name="author" content="Nguyễn Ngọc Quang">',
        '<link rel="alternate" type="application/rss+xml" title="Engineering Journal" href="' +
          origin +
          journalPath(lang) +
          'feed.xml">',
        '<link rel="canonical" href="' + canonical + '">',
        links,
        styles,
        ...Object.entries({
          'og:type': post ? 'article' : 'website',
          'og:url': canonical,
          'og:title': title,
          'og:description': description,
          'og:image': image,
          'og:image:width': '1200',
          'og:image:height': '630',
          'og:image:alt': title,
          'og:locale': lang === 'vi' ? 'vi_VN' : 'en_US',
        }).map(([k, v]) => '<meta property="' + k + '" content="' + escape(v) + '">'),
        '<meta name="twitter:card" content="summary_large_image">',
        '<script type="application/ld+json">' +
          JSON.stringify(data).replaceAll('<', '\\u003c') +
          '</script>',
      ].join('\n');
      const body = await render({ view: 'journal', lang, slug: post?.slug });
      assert(
        body.includes('<h1') &&
          body.includes('Engineering Journal') &&
          !body.includes('id="story-background"'),
      );
      const doc = html
        .replace('<html lang="vi"', '<html lang="' + lang + '"')
        .replace(
          /<title>[\s\S]*?<script type="application\/ld\+json">[\s\S]*?<\/script>/,
          () => head,
        )
        .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
      assert(
        doc.includes('<style>') &&
          doc.includes('<script type="module"') &&
          !doc.includes('quang-poster.webp'),
      );
      if (request) return doc;
      await mkdir('dist' + path, { recursive: true });
      await writeFile('dist' + path + 'index.html', doc);
    }
    const items = posts.map((post) => {
      const href = origin + journalPath(lang, post.slug);
      return (
        '<item><title>' +
        escape(post[lang].title) +
        '</title><link>' +
        href +
        '</link><guid>' +
        href +
        '</guid><pubDate>' +
        new Date(post.date + 'T00:00:00Z').toUTCString() +
        '</pubDate><description>' +
        escape(post[lang].summary) +
        '</description></item>'
      );
    });
    const feed =
      '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Engineering Journal · Nguyễn Ngọc Quang</title><language>' +
      lang +
      '</language><link>' +
      origin +
      journalPath(lang) +
      '</link><description>' +
      escape(intro[lang]) +
      '</description>' +
      items.join('') +
      '</channel></rss>';
    if (request === journalPath(lang) + 'feed.xml') return feed;
    if (!request) await writeFile('dist' + journalPath(lang) + 'feed.xml', feed);
  }
  const map =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((path) => '<url><loc>' + origin + path + '</loc></url>').join('\n') +
    '\n</urlset>\n';
  if (request) return request === '/sitemap.xml' ? map : null;
  await writeFile('dist/sitemap.xml', map);
}
