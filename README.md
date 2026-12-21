# Mini Quang · A portfolio you can rewind

**Nguyễn Ngọc Quang** · Product engineering, full-stack systems and AI automation

[Explore the portfolio](https://mini-quang.vercel.app) · [Meet the cast](#meet-the-cast) · [Six environments](#six-environments) · [Performance contract](docs/performance.md)

Scroll down to watch Mini Quang pull a map from his bag and pass it to a kingfisher. Stop halfway through the handoff. Scroll back and the map lands in the same hand, folds up and disappears into the bag.

I built this bilingual portfolio around three objects from my work. The map represents GIS at IGEO, the parcel follows an order through Vua Thợ, and the chip introduces my work on Rust runtimes and AI systems.

## Meet the cast

**Four skinned characters · 72 bones · 28 Blender Actions**
**[Personal, non-commercial reference only](ASSET-LICENSE.txt).** Select a name to download its GLB. Each clip below was captured from the running WebGL scene.

| [Mini Quang](public/mini-quang.glb) | [Kingfisher](public/kingfisher.glb) | [Otter](public/otter.glb) | [Cuttlefish](public/cuttlefish.glb) |
|:---:|:---:|:---:|:---:|
| ![Quang puts away the chip and draws a map](docs/gallery/mini-quang.gif) | ![The kingfisher takes the map in its beak](docs/gallery/kingfisher.gif) | ![The otter reaches for the parcel](docs/gallery/otter.gif) | ![The robot scans the incoming chip](docs/gallery/cuttlefish.gif) |
| 33 bones · 13 actions | 11 bones · 5 actions | 11 bones · 5 actions | 17 bones · 5 actions |
| Draw, inspect, stow | Fly, brake, receive | Vault and catch | Dive and scan |

## Six environments

The same set of vertices moves between six shapes. The foreground camera projects the active prop or receiving bone into the background, so a ripple can follow a moving beak and a signal can follow a parcel.

| 01 · Signature | 02 · IGEO | 03 · Vua Thợ |
|---|---|---|
| ![Particles around the NQ monogram](docs/gallery/signature.gif) | ![A kingfisher crosses teal elevation contours](docs/gallery/terrain.gif) | ![Amber delivery routes activate around the parcel](docs/gallery/routes.gif) |
| Particles trace the NQ initials and respond to the pointer. | Contours lift under the bird as the paper map opens. | Pulses travel between hubs as the otter takes delivery. |
| **04 · Rust & AI** | **05 · Skills** | **06 · Sài Gòn** |
| ![Binary signals follow a layered chip](docs/gallery/chip.gif) | ![The robot circles Quang on intersecting orbits](docs/gallery/orbit.gif) | ![The cast gathers as the city lights come on](docs/gallery/sunset.gif) |
| A chip separates into layers while binary signals run along its traces. | Tilted elliptical paths frame the technology stack. | The sun drops beside Bitexco and Landmark 81. Windows light up above the river. |

## How the handoff works

1. **Author the motion.** Blender MCP and Python support the modeling and rigging workflow. The arm solve derives the elbow from the wrist target and keeps palm rotation continuous. Separate Actions preserve the timing of each draw, gesture and return. Hair uses directional color and normal maps, while garment folds live in the mesh.
2. **Sample a pose.** The [frame scheduler](src/hooks/frame.ts) advances Lenis before the scene and HUD. The [chapter timeline](src/components/three/journey.ts) maps scroll position to a clip and a normalized time. A paused [Three.js AnimationMixer action](src/components/three/quangMotion.ts) samples that exact pose on each update.
3. **Move the object.** The [delivery controller](src/components/three/delivery.ts) reads a receiving bone in world space, adds a small arc and converts the result back to the prop parent’s local space. Reversing the scroll evaluates the same curve in reverse.
4. **Frame the shot.** [Catmull–Rom splines, camera orbits and tapered ribbons](src/components/three/cinema.ts) guide the cast. [GLSL shaders](src/components/three/environmentShaders.ts) morph [procedural geometry](src/components/three/landscape.ts), shade the sky and illuminate a Canvas-generated skyline.
5. **Keep the copy usable.** React and TypeScript render the Vietnamese and English content. CSS and IntersectionObserver handle entrances. The header remembers light, dark or system mode and applies it to both HTML and WebGL. Custom SVG diagrams explain [business flows](src/components/bespoke/BusinessFlow.tsx), [skills](src/components/bespoke/SkillPlate.tsx) and the [Gióng gzip benchmark](src/components/bespoke/BenchmarkVisualizer.tsx). Reduced motion selects still poses and removes the animated background.

## Performance

| Metric | Before · 4097dea | Current build | Budget |
|---|---:|---:|---:|
| Four GLBs combined | 5.35 MB | 3.54 MB | 5 MiB |
| Entry JS, gzip | ~175 KiB | ~92 KiB | 150 KiB |
| Mini Quang GLB | 4.05 MB | 2.53 MB | 3.75 MiB |

The [asset pipeline](scripts/assets.mjs) uses glTF Transform, Meshopt, Blender vertex AO and KTX2/Basis UASTC. Geometry and textures decode in workers. The scene warms shaders before revealing each rig, instances repeated parts and reduces pixel density under sustained load. The GIFs in this README stay outside the Vite build.

See the [budget, frame measurements and test conditions](docs/performance.md). The 60 FPS target depends on the GPU, browser and display.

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
| `npm test` | Check the rigs, 510 pose comparisons, interrupted gestures and deterministic landscape buffers. Requires Bun. |
| `npm run verify` | Build, run pose checks and launch a temporary preview for the Chromium scroll audit. |
| `npm run gallery` | Capture ten GIFs from a running preview on port 5297. Requires FFmpeg. |

For browser tasks install Chromium with `npx playwright-core install chromium` or set `CHROME` to a local executable. Set `URL` to test an existing preview. For Blender export requirements and rebuilding instructions, see the [asset specification](docs/performance.md#blender-export-specification).

## Licensing and privacy

Original source code is available under [MIT](LICENSE). Portfolio copy, identity, images and other media are excluded. [Mascots and GLBs](ASSET-LICENSE.txt) may be downloaded for personal study only. Commercial use and redistribution are not licensed. Replace the assets and personal content before publishing your own version.

[Privacy policy](https://mini-quang.vercel.app/privacy.html) · [Third-party notices](https://mini-quang.vercel.app/third-party-notices.txt)

The production build collects licenses from bundled dependencies and adds notices for fonts, icons and embedded decoders. Keep these notices with redistributed components.
