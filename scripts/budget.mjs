import assert from 'node:assert/strict';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const KiB = 1024,
  MiB = KiB ** 2;
function cap(label, value, limit) {
  console.log(label, value, '/', limit);
  assert(value <= limit, label + ' exceeds budget');
}
const read = (file) => readFileSync('dist/' + file);
const manifest = JSON.parse(read('.vite/manifest.json'));
const seen = new Set();
function size(id) {
  if (seen.has(id)) return 0;
  seen.add(id);
  const item = manifest[id];
  return (
    gzipSync(read(item.file), { level: 9 }).length +
    (item.imports || []).reduce((n, id) => n + size(id), 0)
  );
}
cap('Entry JS gzip', size('index.html'), 150 * KiB);
assert(
  !seen.has('src/components/three/MiniQuang.tsx') &&
    ![...seen].some((id) => manifest[id].name === 'three-vendor'),
  '3D referenced by initial JS',
);
cap('Deferred scene JS gzip', size('src/components/three/MiniQuang.tsx'), 205 * KiB);
let total = 0,
  geometry = 0,
  texture = 0,
  draws = 0;
const names = ['mini-quang', 'kingfisher', 'otter', 'cuttlefish'];
assert.deepEqual(
  readdirSync('dist')
    .filter((x) => x.endsWith('.glb'))
    .sort(),
  names.map((n) => n + '.glb').sort(),
);
for (const name of names) {
  const hero = name === 'mini-quang';
  const data = read(name + '.glb');
  cap(name, data.length, (hero ? 3840 : 512) * KiB);
  total += data.length;
  const end = 20 + data.readUInt32LE(12);
  const gltf = JSON.parse(data.subarray(20, end));
  assert(gltf.extensionsRequired.includes('EXT_meshopt_compression') && gltf.extras.vertexAO);
  assert.equal(gltf.animations.length, hero ? 13 : 5);
  assert.equal(gltf.meshes.length, 1);
  draws += gltf.meshes[0].primitives.length;
  geometry += gltf.bufferViews.reduce((sum, v) => sum + v.byteLength, 0);
  if (hero) assert.equal(gltf.images.length, 4);
  for (const image of gltf.images || []) {
    assert.equal(image.mimeType, 'image/ktx2');
    assert(gltf.extensionsRequired.includes('KHR_texture_basisu'));
    const v = gltf.bufferViews[image.bufferView];
    const ktx = data.subarray(end + 8 + (v.byteOffset || 0));
    assert.equal(ktx.subarray(1, 7).toString(), 'KTX 20');
    const w = ktx.readUInt32LE(20),
      h = ktx.readUInt32LE(24),
      levels = ktx.readUInt32LE(40);
    assert(
      w > 0 &&
        h > 0 &&
        Math.max(w, h) <= 1024 &&
        levels === 1 + Math.floor(Math.log2(Math.max(w, h))),
    );
    for (let mip = 0; mip < levels; mip++)
      texture += 4 * Math.max(1, w >> mip) * Math.max(1, h >> mip);
  }
}
cap('Total GLB', total, 5 * MiB);
cap('RGBA fallback textures', texture, 4 * MiB);
cap('Full cast + sky, lines, particles and trail', draws + 4, 28);
// Foreground: up to 4x MSAA color/depth plus resolved buffers. Background: no MSAA.
const bytes =
  geometry +
  texture +
  1536 * 768 * 4 +
  Math.ceil(805 * 1.16) * Math.ceil(805 * 1.12) * 40 +
  1350000 * 8 +
  4 * MiB;
cap('Estimated GPU bytes', bytes, 64 * MiB);
for (const file of readdirSync('dist', { recursive: true })) {
  if (!/\.(css|html|js|wasm|glb)$/.test(file)) continue;
  const raw = read(file);
  for (const [suffix, encoded] of [
    ['gz', gzipSync(raw, { level: 9 })],
    ['br', brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } })],
  ]) {
    if (encoded.length < raw.length) writeFileSync('dist/' + file + '.' + suffix, encoded);
  }
}
