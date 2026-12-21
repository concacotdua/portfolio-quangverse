import * as T from 'three';

// The same strand and vertex indices are retained across all six worlds.
// Coordinates are expressed in half-heights of the illustration, Y up.
type Point = [number, number];
type Path = (t: number) => Point;
const tau = 2 * Math.PI;
const rand = (n: number) => {
  const x = Math.sin(113.9 * n + 17.32) * 9157.13;
  return x - Math.floor(x);
};
function poly(...nodes: Point[]): Path {
  const lengths = [0];
  for (let i = 1; i < nodes.length; i++) {
    const [x, y] = nodes[i],
      [a, b] = nodes[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(x - a, y - b));
  }
  return (t) => {
    const d = t * lengths[lengths.length - 1];
    let i = 1;
    while (i < nodes.length - 1 && d > lengths[i]) i++;
    const f = (d - lengths[i - 1]) / Math.max(0.000001, lengths[i] - lengths[i - 1]);
    const [x, y] = nodes[i - 1],
      [a, b] = nodes[i];
    return [x + f * (a - x), y + f * (b - y)];
  };
}
function signature(i: number): Path {
  const j = i % 4,
    d = (Math.floor(i / 4) - 5) * 0.009;
  if (j === 0)
    return poly([-0.81 + d, -0.37], [-0.81 + d, 0.37], [-0.19 + d, -0.37], [-0.19 + d, 0.37]);
  if (j === 1)
    return (t) => [0.34 + (0.37 + d) * Math.cos(t * tau), (0.37 + d) * Math.sin(t * tau)];
  if (j === 2) return poly([0.44 + d, -0.17], [0.81 + d, -0.51]);
  return (t) => [
    (0.83 + 3 * d) * Math.cos(t * tau + i),
    (0.51 + d * 3) * Math.sin(t * tau + i) + 0.18 * Math.cos(t * tau + i),
  ];
}
function contours(i: number, n: number): Path {
  const r = (i + 2) / (n + 1);
  return (t) => {
    const a = t * tau;
    const h =
      1 + 0.14 * Math.sin(a * 3 + r * 4) + 0.08 * Math.sin(a * 6 - r * 3) + 0.04 * Math.cos(9 * a);
    return [
      -0.39 + 0.64 * r + 1.53 * r * Math.cos(a) * h,
      0.54 - 0.94 * r + 0.52 * r * Math.sin(a) * h + 0.09 * Math.cos(2 * a),
    ];
  };
}
function routes(i: number): Path {
  const a = (tau * (i % 12)) / 12 + 0.18,
    b = a + (0.5 - rand(i)) * 1.5;
  const hub: Point = [Math.cos(a) * 0.76, Math.sin(a) * 0.55];
  const end: Point = [1.53 * Math.cos(b), 0.98 * Math.sin(b)];
  if (i < 12) return poly([-0.18, -0.08], hub);
  if (i < 24) return poly(hub, [0.76 * Math.cos(a + tau / 12), 0.55 * Math.sin(a + tau / 12)]);
  return poly(hub, [(hub[0] + end[0]) * 0.5, hub[1]], end);
}
function circuit(i: number, n: number): Path {
  const a = ((i % 4) * Math.PI) / 2,
    c = Math.cos(a),
    s = Math.sin(a);
  const project = (x: number, y: number): Point => [x * c - y * s, x * s + y * c];
  if (i < 8) {
    const r = i < 4 ? 0.49 : 0.39;
    return poly(project(-r, r), project(r, r));
  }
  const lane = (Math.floor(i / 4) - 2) / ((n - 8) / 4 - 1) - 0.5;
  const u = lane * 0.85,
    v = 0.56 + 0.2 * rand(i);
  return poly(
    project(u, 0.49),
    project(u, v),
    project(u * 1.95, v + Math.abs(u) * 0.95),
    project(u * 1.95, 1.03 + rand(i) * 0.53),
  );
}
function orbit(i: number): Path {
  const ring = i % 4,
    a = [0.24, -0.56, 1.13, -0.09][ring];
  const r = [0.91, 0.82, 0.83, 1.06][ring] + Math.floor(i / 4) * 0.008;
  return (t) => {
    const x = r * Math.cos(t * tau),
      y = r * (0.32 + 0.07 * ring) * Math.sin(t * tau);
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  };
}
function river(i: number, n: number): Path {
  const y = -0.43 - (0.58 * i) / n;
  return (t) => [(t - 0.5) * 0.66 + 3 * (rand(i) - 0.5), y + 0.009 * Math.sin(t * 10 + i)];
}

export function buildLandscapes(mobile: boolean) {
  const n = mobile ? 32 : 48,
    samples = mobile ? 48 : 80;
  const shapes = [signature, contours, routes, circuit, orbit, river];
  const geo = new T.BufferGeometry();
  const index: number[] = [];
  const attrs = shapes.map(() => new Float32Array(n * samples * 3));
  const meta = new Float32Array(n * samples * 3);
  for (let i = 0; i < n; i++) {
    const paths = shapes.map((fn) => fn(i, n));
    for (let k = 0; k < samples; k++) {
      const v = i * samples + k,
        t = k / (samples - 1);
      if (k) index.push(v - 1, v);
      meta.set([t, i, rand(v)], v * 3);
      paths.forEach((path, scene) => {
        const [x, y] = path(t);
        attrs[scene].set([x, y, rand(i + scene * 31)], v * 3);
      });
    }
  }
  geo.setIndex(index);
  geo.setAttribute('position', new T.BufferAttribute(meta, 3));
  attrs.forEach((attr, i) => geo.setAttribute('world' + i, new T.BufferAttribute(attr, 3)));
  return geo;
}

// Draw a single reusable skyline texture. The shader lights the windows as the cast gathers.
export function skyline() {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 768;
  const c = canvas.getContext('2d')!;
  function building(x: number, w: number, h: number, shade: number) {
    c.fillStyle = 'rgb(' + shade + ',0,0)';
    c.fillRect(x, 548 - h, w, h);
    for (let u = 4; u < w - 2; u += 6)
      for (let v = 5; v < h - 3; v += 8) {
        const seed = rand(x + u + v * 17);
        if (seed < 0.49) continue;
        c.fillStyle = 'rgb(' + shade + ',' + Math.round(seed * 255) + ',0)';
        c.fillRect(x + u, 548 - h + v, 2, 4);
      }
  }
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < 1536; ) {
      const w = 18 + Math.floor(42 * rand(x + j));
      building(x, w, Math.floor((0.24 + rand(x + 7 * j)) * (124 - 38 * j)), 75 + j * 80);
      x += w + 1;
    }
    if (!j) {
      // Landmark 81 and the cantilevered observation deck of Bitexco.
      [235, 312, 380, 335, 275, 194].forEach((h, i) => building(1010 + i * 15, 16, h, 190));
      building(1046, 4, 439, 210);
      building(1043, 9, 396, 210);
      c.fillStyle = '#b00000';
      c.beginPath();
      c.moveTo(422, 548);
      c.quadraticCurveTo(390, 220, 478, 269);
      c.lineTo(479, 548);
      c.fill();
      c.beginPath();
      c.ellipse(468, 341, 55, 9, -0.1, 0, tau);
      c.fill();
      for (let y = 363; y < 510; y += 9) {
        c.fillStyle = '#adda00';
        c.fillRect(428, y, 43, 1);
      }
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  return texture;
}
