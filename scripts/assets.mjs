import { NodeIO } from '@gltf-transform/core';
import {
  ALL_EXTENSIONS,
  EXTMeshoptCompression,
  KHRTextureBasisu,
} from '@gltf-transform/extensions';
import { dedup, quantize, join } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import basis from '@gpu-tex-enc/basis';
import assert from 'node:assert/strict';
// Set BLENDER_EXPORTS in an authoring build, or use the explicit CLI argument.
const dir = process.argv[2] || process.env.BLENDER_EXPORTS;
if (!dir && process.env.npm_lifecycle_event === 'build') process.exit(0);
assert(
  dir && resolve(dir) !== resolve('public'),
  'Pass a separate directory containing all four Blender GLBs.',
);
const tmp = mkdtempSync(tmpdir() + '/quang-bake-');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const bytes = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
function bake(mesh) {
  const positions = [],
    normals = [],
    indices = [],
    parts = [];
  let count = 0;
  for (const p of mesh.listPrimitives()) {
    const pos = p.getAttribute('POSITION'),
      n = p.getAttribute('NORMAL'),
      c = p.getAttribute('COLOR_0');
    assert(pos && n && c && p.getIndices() && p.getMode() === 4);
    assert(
      pos.getArray() instanceof Float32Array && n.getArray() instanceof Float32Array,
      'Use Blender float position/normal exports',
    );
    positions.push(bytes(new Float32Array(pos.getArray())));
    normals.push(bytes(new Float32Array(n.getArray())));
    indices.push(bytes(Uint32Array.from(p.getIndices().getArray(), (i) => i + count)));
    const unique = c.clone();
    p.setAttribute('COLOR_0', unique);
    parts.push(unique);
    count += pos.getCount();
  }
  const file = tmp + '/mesh';
  writeFileSync(
    file,
    Buffer.concat([bytes(new Uint32Array([count])), ...positions, ...normals, ...indices]),
  );
  execFileSync(process.env.BLENDER || 'blender', [
    '-b',
    '--factory-startup',
    '--python-exit-code',
    '1',
    '-P',
    'scripts/bake-ao.py',
    '--',
    file,
  ]);
  const ao = readFileSync(file + '.ao');
  assert.equal(ao.length, count);
  let index = 0;
  for (const attr of parts) {
    const value = [];
    for (let i = 0; i < attr.getCount(); i++) {
      attr.getElement(i, value);
      const factor = ao[index++] / 255;
      for (let k = 0; k < 3; k++) value[k] *= factor;
      attr.setElement(i, value);
    }
  }
}
const models = ['kingfisher', 'otter', 'cuttlefish', 'mini-quang'];
try {
  let total = 0;
  for (const name of models) {
    const file = name + '.glb';
    const doc = await io.read(resolve(dir, file)),
      root = doc.getRoot();
    assert.equal(root.listAnimations().length, name === 'mini-quang' ? 13 : 5);
    assert(!root.getExtras().vertexAO, 'Use original Blender exports to avoid double baking');
    root.listMeshes().forEach(bake);
    root.setExtras({ ...root.getExtras(), vertexAO: true });
    for (const tex of root.listTextures()) {
      assert(
        ['image/png', 'image/jpeg'].includes(tex.getMimeType()),
        'Use uncompressed PNG or JPEG exports',
      );
      const [width, height] = tex.getSize();
      assert(
        width <= 1024 && height <= 1024 && width % 4 === 0 && height % 4 === 0,
        'Export ≤1024px, 4px aligned textures',
      );
      const linear = root
        .listMaterials()
        .some(
          (m) =>
            m.getNormalTexture() === tex ||
            m.getMetallicRoughnessTexture() === tex ||
            m.getOcclusionTexture() === tex,
        );
      const input = tmp + '/source.' + (tex.getMimeType() === 'image/png' ? 'png' : 'jpg');
      writeFileSync(input, tex.getImage());
      const out = basis.generate(input, 'UASTC', true, [
        '-uastc_level',
        '3',
        '-mipmap',
        ...(linear ? ['-linear', '-mip_linear'] : []),
      ]);
      tex.setImage(readFileSync(out)).setMimeType('image/ktx2').setURI('');
      doc.createExtension(KHRTextureBasisu).setRequired(true);
    }
    await doc.transform(
      dedup(),
      join({ keepNamed: true }),
      quantize({
        pattern: /^(NORMAL|TEXCOORD_0|COLOR_0)$/,
        quantizeNormal: 12,
        quantizeTexcoord: 14,
        quantizeColor: 8,
      }),
    );
    doc.createExtension(EXTMeshoptCompression).setRequired(true);
    const data = await io.writeBinary(doc);
    const roundtrip = await io.readBinary(data);
    assert.deepEqual(
      roundtrip
        .getRoot()
        .listAnimations()
        .map((a) => a.getName()),
      root.listAnimations().map((a) => a.getName()),
    );
    console.log(name, data.byteLength);
    assert(data.length <= (name === 'mini-quang' ? 3840 : 512) * 1024);
    total += data.length;
    writeFileSync(tmp + '/' + file, data);
  }
  assert(total <= 5 * 1024 ** 2);
  for (const name of models) copyFileSync(tmp + '/' + name + '.glb', 'public/' + name + '.glb');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
