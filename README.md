# Mini Quang

[**Explore the live portfolio →**](https://mini-quang.vercel.app)

**Nguyễn Ngọc Quang** · Product Engineer · Full-stack & AI Systems

A bilingual portfolio you can explore in either direction. Scroll through my work in GIS, commerce and AI systems, or use the chapter navigation to jump straight to a project.

![Mini Quang passes a map to a kingfisher, a parcel to an otter and a chip to a robot](./design/journey-preview.jpg)

### The story

| Chapter | What to watch for |
| --- | --- |
| IGEO | A paper map unfolds into contours as the kingfisher approaches. |
| Vua Thợ | Routes branch out from a parcel before the otter catches it. |
| Rust & AI | The chip separates into layers on its way to the robot. |

### Behind the animation

[Lenis scroll state](./src/hooks/useScrollStory.ts) feeds a [chapter timeline](./src/components/three/journey.ts). Each frame samples Blender Actions directly. The [handoff](./src/components/three/delivery.ts) follows a bone on the receiving character, so scrolling back retraces the same path.

All four characters share a Three.js canvas. The mobile layout skips the desktop background canvas and loads companions as their chapters approach. Reduced motion uses still poses.

### Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` followed by `npm run preview` to test the optimized site. With Bun installed, `bun design/check-journey.ts` checks 255 poses and the three handoffs in both directions.

### 3D assets

[Mini Quang](./public/mini-quang.glb) · [Kingfisher](./public/kingfisher.glb) · [Otter](./public/otter.glb) · [Cuttlefish](./public/cuttlefish.glb)

The GLBs use Meshopt compression. Load them with Three.js GLTFLoader and MeshoptDecoder.
