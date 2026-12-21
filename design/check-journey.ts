// Run with bun design/check-journey.ts. The browser smoke test covers texture decoding.
import assert from 'node:assert/strict';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createQuangMotion, items } from '../src/components/three/quangMotion';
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
function sample(i: number, t: number) {
  transfer.restore();
  actor.update(0.016, sampleAt(i, t), 0, 0, false);
  transfer.place(i, t, friends, false);
  scene.updateMatrixWorld(true);
  const values: number[] = [];
  scene.traverseVisible((o) => {
    if (o instanceof T.Bone) values.push(...o.matrixWorld.elements);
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
for (let i = 0; i < 5; i++)
  for (let n = 0; n <= 50; n++) poses.push({ i, t: n / 50, v: sample(i, n / 50) });
for (const { i, t, v } of poses.reverse()) {
  const r = sample(i, t);
  assert.equal(v.length, r.length);
  const delta = Math.max(...v.map((a, n) => Math.abs(a - r[n])));
  assert(delta < 1e-5, 'chapter ' + i + ' at ' + t + ' changed by ' + delta);
}
console.log(poses.length + ' poses match in reverse, all three receivers verified');
