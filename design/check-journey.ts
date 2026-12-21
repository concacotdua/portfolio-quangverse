// Run with bun design/check-journey.ts. The browser smoke test covers texture decoding.
import assert from 'node:assert/strict';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createQuangMotion, items } from '../src/components/three/quangMotion';
import { orbit } from '../src/components/three/cinema';
import { cast, sampleAt } from '../src/components/three/journey';
import { delivery, companion } from '../src/components/three/delivery';

const loader = new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .register(() => ({ name: 'poseTest', loadTexture: () => Promise.resolve(null) }));
const load = async (name: string) =>
  loader.parseAsync(await Bun.file('public/' + name + '.glb').arrayBuffer(), '');
const hero = await load('mini-quang');
const scene = new T.Scene(),
  light = new T.PointLight();
scene.add(hero.scene, light);
const actor = createQuangMotion(hero.scene, hero.animations);
const transfer = delivery(hero.scene, light, scene);
const friends = {};
for (const [i, id] of cast.entries()) {
  const f = companion(await load(id), i);
  friends[id] = f;
  scene.add(f.model);
}
const camera = new T.OrthographicCamera();
const ribbon = scene.getObjectByName('Flight ribbon') as T.Mesh;
function sample(i: number, t: number, mobile: boolean) {
  transfer.restore();
  actor.update(0.016, sampleAt(i, t), 0, 0, false);
  transfer.place(i, t, friends, false, mobile);
  orbit(camera, i, t, mobile, false);
  camera.updateMatrixWorld();
  scene.updateMatrixWorld(true);
  const values = [...camera.matrixWorld.elements];
  if (ribbon.visible) {
    const steps = mobile ? 16 : 32;
    assert.equal(ribbon.geometry.drawRange.count, steps * 12);
    values.push(...ribbon.geometry.attributes.position.array.slice(0, (steps + 1) * 12));
  }
  scene.traverseVisible((o) => {
    if (o instanceof T.Bone || o instanceof T.Mesh || o instanceof T.Line)
      values.push(...o.matrixWorld.elements);
  });
  assert(values.every(Number.isFinite));
  if (i < 3 && t >= 0.72 && t <= 0.84) {
    const prop = hero.scene.getObjectByName(items[i])!;
    assert(prop.getWorldPosition(new T.Vector3()).distanceTo(friends[cast[i]].receive()) < 0.001);
    assert(prop.scale.x > 0.9);
  }
  return values;
}
const poses = [];
for (const mobile of [false, true])
  for (let i = 0; i < 5; i++)
    for (let n = 0; n <= 50; n++)
      poses.push({ mobile, i, t: n / 50, v: sample(i, n / 50, mobile) });
for (const { mobile, i, t, v } of poses.reverse()) {
  const r = sample(i, t, mobile);
  assert.equal(v.length, r.length);
  const delta = Math.max(...v.map((a, n) => Math.abs(a - r[n])));
  assert(delta < 1e-5, 'chapter ' + i + ' at ' + t + ' changed by ' + delta);
}
console.log(poses.length + ' poses match in reverse, all three receivers verified');

transfer.restore();
actor.update(0, sampleAt(0, 0.2), 0, 0, true);
transfer.place(0, 0.2, friends, true);
assert.equal(ribbon.visible, false);

// A tap during either half of the exchange must not teleport the wrist.
transfer.restore();
const hand = hero.scene.getObjectByName('HandR')!;
const position = () => hand.getWorldPosition(new T.Vector3());
actor.update(0, null, 0, 0, false);
actor.play(0);
for (const [dt, to] of [
  [0.38, 1],
  [0.85, 2],
  [0.08, 0],
]) {
  actor.update(dt, null, 0, 0, false);
  const before = position();
  const rotation = hand.getWorldQuaternion(new T.Quaternion());
  actor.play(to);
  actor.update(0, null, 0, 0, false);
  assert(before.distanceTo(position()) < 0.001);
  assert(
    rotation.normalize().angleTo(hand.getWorldQuaternion(new T.Quaternion()).normalize()) < 0.002,
  );
}
console.log('Interrupted item changes preserve wrist position and rotation');

// Both vertex budgets must keep stable correspondences when the dock remounts.
for (const mobile of [true, false]) {
  const { buildLandscapes } = await import('../src/components/three/landscape');
  const original = buildLandscapes(mobile);
  const rebuilt = buildLandscapes(mobile);
  const count = original.getAttribute('position').count;
  assert.ok(count <= (mobile ? 1536 : 3840));
  for (let n = 0; n < 6; n++) {
    const attr = original.getAttribute('world' + n);
    assert.equal(attr.count, count);
    assert.ok(attr.array.every(Number.isFinite));
    assert.deepEqual(attr.array, rebuilt.getAttribute('world' + n).array);
  }
  original.dispose();
  rebuilt.dispose();
  console.log('6 reproducible landscapes, vertices:', count);
}
