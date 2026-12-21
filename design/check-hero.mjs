import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AnimationMixer } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const data = await readFile('public/mini-quang.glb');
const {scene, animations} = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  // Node checks bone poses only. Texture decoding is checked in the browser.
  .register(() => ({name:'poseTest',loadTexture:()=>Promise.resolve(null)}))
  .parseAsync(Uint8Array.from(data).buffer, '');
const mixer = new AnimationMixer(scene);
const bones = [], surfaces = new Set();
scene.traverse(node => {
  if(node.isBone) bones.push(node);
  if(node.isSkinnedMesh) surfaces.add(node.material.name);
});
console.log(bones.length,'bones',surfaces.size,'materials');
assert.equal(bones.length,33);
assert.equal(animations.length,12);
const items = ['Map','Parcel','Chip'];
for(const [i,item] of items.entries()) {
  for(const action of ['Idle','Draw','Stow',['Inspect','Offer','Spin'][i]]) {
    const clip = animations.find(c=>c.name==='MQ_'+action+'_'+item);
    const track = mixer.clipAction(clip).play();
    track.paused=true;
    const sample = t => {
      track.time=clip.duration*t;
      mixer.update(0);
      scene.updateMatrixWorld(true);
      const pose = bones.flatMap(b=>b.matrixWorld.elements);
      assert(pose.every(Number.isFinite));
      for(const prop of items) {
        const scale=scene.getObjectByName(prop).scale.x;
        if(prop!==item) assert(scale<.001);
        else if(action==='Draw'?t>.8:action==='Stow'?t<.1:true) assert(scale>.99);
      }
      return pose;
    };
    const poses=Array.from({length:21},(_,i)=>sample(i/20));
    assert(poses[0].some((x,i)=>Math.abs(poses[10][i]-x)>.01));
    for(let i=20;i>=0;i--) assert.deepEqual(sample(i/20),poses[i]);
    track.stop();
    console.log(clip.name,'OK');
  }
}
