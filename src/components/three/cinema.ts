import * as T from 'three';
import { smooth } from './journey';

// Paths describe the centre of the body, while the GLBs pivot at their feet.
// Positive Z crosses in front of Quang. Leave the delivery interval untouched.
const paths = [
  [
    [-4.1, 0.25, -1],
    [-2.05, 1.03, 0.1],
    [0.24, -0.13, 1.9],
    [-0.98, -0.26, 1.4],
    [-1.92, -0.14, 0.05],
  ],
  [
    [2.9, -0.94, -0.5],
    [1.7, -0.82, 1.5],
    [-0.68, 0.12, 1.8],
    [-1.74, -0.24, 0.65],
    [-1.84, -0.4, 0.05],
  ],
  [
    [-3.3, 0.3, -0.5],
    [-1.42, -0.46, 0.4],
    [0.14, -0.08, 1.75],
    [-0.72, 1.04, 1],
    [-1.86, -0.4, 0.05],
  ],
  [
    [2.6, 0.9, -1],
    [0.65, 1.3, -0.5],
    [-0.46, 0.96, 0.6],
    [0.38, -0.96, 1.6],
    [2.54, -0.42, 0.1],
  ],
].map((points) => new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))));
const colors = [0x32dfed, 0xffb15f, 0x81beff, 0x54ebd1];
const count = 32;

export function orbit(
  camera: T.OrthographicCamera,
  chapter: number,
  t: number,
  mobile: boolean,
  still: boolean,
) {
  const wave = still ? 0 : Math.sin(Math.PI * t);
  const yaw = (chapter % 2 ? -1 : 1) * wave * Math.cos(Math.PI * t) * (mobile ? 0.27 : 0.51);
  camera.position.set(10 * Math.sin(yaw), 0.54 + wave * (mobile ? 0.25 : 0.68), 10 * Math.cos(yaw));
  camera.lookAt(0, 0, 0);
}

export function cinema(scene: T.Scene) {
  // Two tapered strands share one dynamic buffer and one draw call.
  const xyz = new T.BufferAttribute(new Float32Array((count + 1) * 4 * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  const rgba = new T.BufferAttribute(new Float32Array(xyz.count * 4), 4);
  const indices: number[] = [];
  for (let i = 0; i <= count; i++) {
    const fade = (1 - i / count) ** 2;
    for (let k = 0; k < 4; k++) {
      const n = i * 4 + k;
      rgba.setXYZW(n, 1, 1, 1, fade);
      if (i < count && k % 2 === 0) indices.push(n, n + 1, n + 4, n + 1, n + 5, n + 4);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', xyz);
  geometry.setAttribute('color', rgba);
  geometry.setIndex(indices);
  const material = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
  });
  material.forceSinglePass = true;
  const ribbon = new T.Mesh(geometry, material);
  ribbon.name = 'Flight ribbon';
  ribbon.frustumCulled = false;
  scene.add(ribbon);
  const point = new T.Vector3(),
    next = new T.Vector3();
  return (index: number, t: number, model: T.Group | undefined, mobile: boolean) => {
    ribbon.visible = false;
    if (!model || index < 0 || index > 3) return;
    const satellite = index === 3;
    const u = satellite ? smooth(t, 0.04, 0.94) : smooth(t, 0, 0.39);
    if (u <= 0 || u >= 1) return;
    const path = paths[index];
    const mix = satellite ? 1 : 1 - smooth(u, 0.72, 1);
    const fade = smooth(u, 0, 0.16) * (satellite ? 1 - smooth(u, 0.8, 1) : 1);
    const depth = path.getPoint(u, point).z;
    const size = fade * (satellite ? 0.43 : 0.74 + Math.max(0, depth) * (mobile ? 0.22 : 0.35));
    const scale = T.MathUtils.lerp(model.scale.x, size, mix);
    model.visible = scale > 0.001;
    model.scale.setScalar(scale);
    model.position.lerp(point, mix);
    model.position.y -= scale * 1.1 * mix;

    const bank = Math.sin(2 * Math.PI * u) * mix;
    model.rotation.z = bank * (index === 1 ? 0.16 : 0.38);
    model.rotation.y += mix * (index === 0 ? -0.19 - 1.66 * smooth(u, 0.51, 0.71) : bank * 0.65);
    if (!model.visible || mix < 0.001) return;
    ribbon.visible = true;
    material.color.setHex(colors[index]);
    material.opacity = 0.85 * fade * mix;
    const steps = mobile ? count / 2 : count;
    geometry.setDrawRange(0, steps * 12);
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const p = Math.max(0, u - s * 0.42);
      path.getPoint(p, point);
      path.getPoint(p + 0.001, next).sub(point);
      const inv = 1 / Math.max(0.00001, Math.hypot(next.x, next.y));
      for (let k = 0; k < 4; k++) {
        const side = (k < 2 ? -0.09 : 0.09) + (k % 2 ? 1 : -1) * (k < 2 ? 0.045 : 0.023);
        const d = side * (1 - s) * inv;
        xyz.setXYZ(4 * i + k, point.x - next.y * d, point.y + next.x * d, point.z - 0.16);
      }
    }
    xyz.needsUpdate = true;
  };
}
