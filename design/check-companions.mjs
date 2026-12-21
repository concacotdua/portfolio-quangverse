// Run from the portfolio root after exporting. Exercise the same decoder as the browser.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { AnimationMixer } from 'three';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
for (const [name, clips] of Object.entries({
  Kingfisher: ['Idle', 'Scout', 'Flutter','Flight','Brake'],
  Otter: ['Idle', 'Peek', 'Wave','Vault','Catch'],
  Cuttlefish: ['Idle', 'Glide', 'Hello','Dive','Scan'],
})) {
  const bytes = await readFile('public/' + name.toLowerCase() + '.glb');
  const asset = await loader.parseAsync(Uint8Array.from(bytes).buffer, '');
  assert.deepEqual(asset.animations.map(c => c.name).sort(), clips.map(c => name + '_' + c).sort());
  const mixer = new AnimationMixer(asset.scene);
  for (const clip of asset.animations) {
    const action = mixer.clipAction(clip).play();
    action.paused = true;
    const sample = progress => {
      action.time = clip.duration * progress;
      mixer.update(0);
      asset.scene.updateMatrixWorld(true);
      const values = [];
      asset.scene.traverse(obj => {
        if (obj.isBone) values.push(...obj.matrixWorld.elements);
      });
      assert(values.length && values.every(Number.isFinite));
      return values;
    };
    const a = sample(.33);
    assert(sample(.62).some((v,i) => Math.abs(v - a[i]) > .01));
    assert.deepEqual(sample(.33), a);
    action.stop();
    console.log(clip.name, a.length / 16, 'bones OK');
  }
}
