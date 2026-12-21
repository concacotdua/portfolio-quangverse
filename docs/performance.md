# Performance contract

Freeze these limits before importing a Blender release. Baseline commit 4097dea delivered 5,352,500 bytes of GLB files and about 175 KiB of initial gzip JS. The 23 skinned material groups already share four meshes. Keep material detail and all 28 actions.

| Resource | Hard ceiling | Scope |
| --- | ---: | --- |
| Hero | 3.75 MiB | Meshopt GLB including four UASTC maps |
| Companion | 512 KiB each | One rig per file |
| All models | 5 MiB | Sum on disk before HTTP coding |
| Textures | 1024 px per side, 4 MiB decoded | KTX2 with mipmaps. Count RGBA8 fallback too |
| Initial JS | 150 KiB gzip | Entry and every static import, excluding deferred modules |
| Deferred 3D JS | 205 KiB gzip | Three, loaders and scene code combined |
| Draw calls | 28 per frame | Both canvases, including the full cast |
| GPU memory | 64 MiB estimated | Decoded geometry and texture data, surfaces, skeletons and headroom |
| Pixel ratio | 2 | Lower pixel caps per surface, never enlarge beyond device DPR |

Target a 16.67 ms frame at 60 Hz. Measure actual WebGL submissions separately from browser callbacks on a warm round trip. Audit first visits for stalls. A simulated viewport is not a physical device test. Never reduce geometry, clip duration or texture dimensions just to pass a budget.

## Blender export specification

Export the complete cast into a separate directory. Keep the source meshes and actions in the authoring project. The optimized runtime files in `public/` are outputs.

| File | Bones | Actions | Material groups | Texture inputs |
|---|---:|---:|---:|---|
| mini-quang.glb | 33 | 13 | 10 | Woven check, Porcelain grain, Fibre relief, Chestnut fibres |
| kingfisher.glb | 11 | 5 | 4 | Vertex color |
| otter.glb | 11 | 5 | 4 | Vertex color |
| cuttlefish.glb | 17 | 5 | 5 | Vertex color |

Use one skinned mesh per character, indexed triangles, float positions and normals, and an active `COLOR_0` layer on every primitive. Preserve bone names and export each action as an NLA track. Use embedded RGB PNG or JPEG with dimensions divisible by four. Keep normal maps separate from color maps. Do not apply the vertex bake twice.

With Blender on PATH or `BLENDER` pointing to its executable, choose one route.

```sh
# Process a folder of new GLBs into public/
npm run assets -- ./design/exports

# Or bake automatically before the build and run the release checks
BLENDER_EXPORTS=./design/exports npm run verify
```

For a reproducible starting point, recover the previous public assets into an empty folder with `git archive 4097dea public | tar -x -C /path/to/empty-folder` and pass its `public` subdirectory as the input.

1. [glTF Transform](../scripts/assets.mjs) reads Meshopt or raw glTF and checks the action count. [Blender](../scripts/bake-ao.py) casts 12 short hemisphere rays per vertex against the rest mesh. The bake multiplies RGB by a subtle occlusion factor and leaves alpha intact.
2. Basis Universal writes UASTC KTX2 with a full mip chain. Data maps use linear filtering. Four maps retain their source dimensions of 256×256, 192×192 and two at 768×192.
3. Deduplication, compatible primitive joining, selective quantization and Meshopt encoding preserve unquantized positions, animation tracks and out-of-range UVs. All four assets are staged and their animation names read back before copying.
4. A normal build uses the checked-in GLBs. The Basis transcoder JS and WASM are copied from the installed Three.js version. [The build gate](../scripts/budget.mjs) validates sizes, format, mip levels and the static Vite import graph. It emits smaller `.br` and `.gz` sidecars where useful. A static host must negotiate `Accept-Encoding` or use its own compression. Sidecars alone do not prove wire compression.

## Rendering strategy

- A shared application clock advances Lenis first. Scene updates, backdrop, HUD and pointer use the same frame. An earlier GSAP ticker and ScrollTrigger refresh path were removed. Native viewport observers trigger CSS transitions. The entry stylesheet ships in the prerendered HTML.
- The hero loads after the first render, with a 300 ms idle deadline. The Basis runtime loads alongside the hero. Companions start loading within 1.1 viewport heights of their chapter. KTX2 and Meshopt use one or two workers per decoder. Parsing and scene assembly still run on the main thread.
- Three.js prepares shaders with `compileAsync`. Map contours share a line buffer, pins and beacons use instancing, and both wake strands share a dynamic buffer. The foreground retains separate materials for fabric, metal and skin.
- The foreground caps DPR at 1.45 on desktop and 1.25 on mobile. Background caps are 1.15 and 1.5. Sustained slow frames reduce both by 16% until scrolling settles. The background uses 3,840 desktop or 1,536 mobile vertices.
- Hidden tabs stop the shared clock. A mobile stage below the viewport skips rendering. Still chapters skip foreground updates, while the background runs at a lower rate. Reduced motion disables Lenis smoothing and the backdrop. Unmount releases GPU buffers, textures, skeletons and contexts.
- Estimated GPU allocation includes decoded GLB buffer views, RGBA fallback mipmaps, the skyline, capped drawing buffers, a 4× MSAA allowance for the cast and 4 MiB of overhead. This is a planning model. Driver allocations, compositing and transient decode memory vary.

## Verification

Run `npm run verify` with Node.js, Bun and Chromium installed. For the published measurements the production build ran locally in headless Chromium with Playwright. Each pass scrolls the full document in six seconds, checks every chapter, waits 350 ms and reverses. A separate wheel test exercises Lenis. The audit also tests resizing and toggling reduced motion.

| Viewport | Device scale | Scene renders/s ↓ / ↑ | p95 browser interval ↓ / ↑ | Peak draws |
|---|---:|---:|---:|---:|
| 390 × 850, light | 3 | 60 / 60 | 16.8 / 16.7 ms | 26 |
| 1366 × 850, dark | 2 | 60 / 60 | 16.8 / 16.7 ms | 26 |

The full rebake run recorded 37 compressed texture uploads on each viewport. Estimated GPU allocation was 63.78 MiB. The renderer counters count WebGL clears on each canvas, rounded per second. Interval percentiles come from browser frame timestamps. An earlier phone-sized run recorded one interval over 25 ms on the first downward pass. These figures exclude initial page loading and do not measure actual phone thermals, touch latency or displayed GPU frames.

For a device check, open a fresh tab on a phone, scroll through every first handoff and return to the hero. Repeat once warm, rotate the device, then enable reduced motion and repeat. Record the device, browser, power mode and long frames separately.
