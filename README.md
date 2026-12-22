# Nguyễn Ngọc Quang · Personal portfolio

**Product Engineer · Full-stack development & AI automation**

[View portfolio](https://mini-quang.vercel.app/) · [Recruiter view](https://mini-quang.vercel.app/recruiter/?lang=en) · [Work experience](https://mini-quang.vercel.app/#experience) · [Selected projects](https://mini-quang.vercel.app/#projects) · [Contact](https://mini-quang.vercel.app/#contact)

I build web products for people who manage field services, online stores and geographic data. This repository powers my portfolio in Vietnamese and English.

[![Quang’s portfolio homepage with work highlights and an interactive introduction](docs/gallery/portfolio.gif)](https://mini-quang.vercel.app/)

## Selected work

- **Vua Thợ** — I built a portal where partners and branches manage jobs, request rework and reconcile invoices. For VT Mall, I standardized technical SEO across roughly 4,500 products and 425 categories.
- **IGEO** — I turned paper maps into searchable digital layers and delivered the Web GIS application from the React interface through the Node.js API, PostgreSQL database and production deployment.
- **[Gióng Runtime · PR #500](https://github.com/giong-run/Giong/pull/500)** — I added an opt-in gzip path for small HTTP responses. On a 5,000-byte HTML sample, median compression CPU time fell from 17 µs to 7 µs on AMD64.
- **Director Studio · Personal project** — I built tools for AI-assisted video production that stream job progress to the browser and coordinate GPU access across render jobs.

Use **⌘ K** or **Ctrl K** to jump to a case study, download a CV or change the theme. The [B2B](https://mini-quang.vercel.app/vuatho/?lang=en), [GIS](https://mini-quang.vercel.app/igeo/?lang=en) and [Rust](https://mini-quang.vercel.app/giong/?lang=en) pages include interactive architecture diagrams and load without WebGL.

## Engineering Journal

[English](https://mini-quang.vercel.app/en/journal/) · [Tiếng Việt](https://mini-quang.vercel.app/journal/) · [RSS](https://mini-quang.vercel.app/en/journal/feed.xml)

Each article pairs a small interactive example with public source links. Run `node scripts/check-journal.mjs` after building to verify the localized pages, metadata and interactive controls. To regenerate social cards, run the check with `COVERS=1` before rebuilding.

## How I built the site

React and TypeScript render the bilingual [portfolio content](src/data/profile.ts). Vite [prerenders the page](scripts/prerender.mjs) so visitors can read it while the 3D assets load. The [interactive benchmark](src/components/bespoke/BenchmarkVisualizer.tsx) lets readers compare latency and throughput for the Gióng contribution.

[One frame loop](src/hooks/frame.ts) synchronizes Lenis, Three.js and Canvas. The [timeline](src/components/three/journey.ts) maps scroll position to animation time, so reversing direction restores the same pose. Reduced motion keeps the illustrations still and removes the animated background.

### Performance

| Resource | [Baseline](https://github.com/concacotdua/portfolio-quangverse/commit/4097dea) | Current build | Budget |
|---|---:|---:|---:|
| Initial JavaScript, gzip | ~175 KiB | ~92 KiB | 150 KiB |
| Combined 3D assets | 5.35 MB | 3.54 MB | 5 MiB |

The [asset pipeline](scripts/assets.mjs) uses Meshopt and KTX2 compression. The renderer adapts pixel density under load. See [measurements and test conditions](docs/performance.md).

<details>
<summary>Design assets · Four animated previews and GLB downloads</summary>

I used Blender MCP and Python for rigging and animation. Select a model name to open its GLB. [Personal, non-commercial reference only](ASSET-LICENSE.txt).

| [Mini Quang](public/mini-quang.glb) | [Kingfisher](public/kingfisher.glb) | [Otter](public/otter.glb) | [Cuttlefish](public/cuttlefish.glb) |
|:---:|:---:|:---:|:---:|
| ![Quang puts away the chip and draws a map](docs/gallery/mini-quang.gif) | ![The kingfisher takes the map in its beak](docs/gallery/kingfisher.gif) | ![The otter reaches for the parcel](docs/gallery/otter.gif) | ![The robot scans the incoming chip](docs/gallery/cuttlefish.gif) |

</details>

## Run locally

Use Node.js 22.12+ and npm. The optimized GLBs are checked in. Blender is only needed to rebuild them.

```sh
npm ci
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Type-check, bundle with Vite, check asset budgets and generate Brotli/gzip variants. |
| `npm run preview -- --port 5297` | Serve the production build for a visual check. |
| `npm test` | Verify scroll reversibility and animation consistency. Requires Bun. |
| `npm run verify` | Build, run pose checks and launch a temporary preview for the Chromium scroll audit. |
| `npm run gallery` | Capture ten GIFs from a running preview on port 5297. Requires FFmpeg. |

For browser tasks install Chromium with `npx playwright-core install chromium` or set `CHROME` to a local executable. Set `URL` to test an existing preview. For Blender export requirements and rebuilding instructions, see the [asset specification](docs/performance.md#blender-export-specification).

## Licensing and privacy

Original source code is available under [MIT](LICENSE). Portfolio copy, identity, images and other media are excluded. [Mascots and GLBs](ASSET-LICENSE.txt) may be downloaded for personal study only. Commercial use and redistribution are not licensed. Replace the assets and personal content before publishing your own version.

[Privacy policy](https://mini-quang.vercel.app/privacy.html) · [Third-party notices](https://mini-quang.vercel.app/third-party-notices.txt)

The production build collects licenses from bundled dependencies and adds notices for fonts, icons and embedded decoders. Keep these notices with redistributed components.

## Public GitHub activity

[Activity](https://mini-quang.vercel.app/#github) loads near the projects section. The server queries GitHub anonymously for recently pushed public repositories, merged pull requests and public release events. This is a recent sample, not a complete contribution history. GitHub may delay indexing. Visibility changes may take a cache cycle (10 minutes) plus upstream delays to appear.

No credentials are required. Keep the function anonymous. It excludes private and internal repositories, rechecks PR repository visibility, and omits raw events, branches, commit text, PR titles and email addresses.

Run `node --test scripts/github-public.test.mjs` for the privacy checks. After building, run `node scripts/check-footprint.mjs` with Chromium installed to verify the live feed.

## Journal publishing

Production renders the journal, RSS feeds and sitemap from a private Vercel Blob store. Only published revisions are passed to the public renderer. The initial articles seed an empty store on first save. Back up the private store separately from the source repository.

The authoring API needs production-only BLOB_READ_WRITE_TOKEN and JOURNAL_PASSWORD_HASH. Use a high-entropy random password and configure its SHA-256 digest as a sensitive server variable. The authoring origin is restricted to the production hostname. No development backdoor is included. Sessions expire after four hours and a new login replaces the previous session.

Run `npm run build` then `node scripts/test-studio.mjs` to exercise the editor with isolated data. Never commit an export containing drafts or credentials.

### Inline editing

The web résumé and journal share a versioned JSON document. Each has an independent draft and published revision. Reordering the journal updates its public ordering after confirmation. The web résumé references three existing case studies. Downloadable CVs remain separate files.

For local editing, generate a separate random password, store it in a password manager and set its SHA-256 hex digest as `LOCAL_STUDIO_HASH` in an ignored `.env.local`. Run `npm run dev` on loopback. The first write creates `.studio-local/journal.json` using an atomic rename. Keep that directory outside Git and deployments. With no local digest the authoring endpoint stays disabled.

Local changes never sync to production automatically. Production writes conditional updates to private Blob storage and serves the new public revision on the next request without a rebuild. On a conflict, export the current edits before reloading. The export contains unencrypted JSON for the open draft or, from the library, the published posts. It is not a complete backup. No GitHub write credentials are required.

Run `node scripts/test-inline.mjs` with `CHROME` set to a Chromium executable for an isolated local session and persistence check.
