import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { AnimationMixer, LoopOnce } from 'three';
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
assert.equal(animations.length,13);
const limbs = ['ForearmR','HandR'].map(name => scene.getObjectByName(name));
const lengths = limbs.map(b => b.position.length());
const items = ['Map','Parcel','Chip'];
for(const [i,item] of items.entries()) {
  for(const action of ['Idle','Draw','Stow',['Inspect','Offer','Spin'][i],...(i===2?['Wave']:[])]) {
    const clip = animations.find(c=>c.name==='MQ_'+action+'_'+item);
    const track = mixer.clipAction(clip).play();
    track.setLoop(LoopOnce,1);
    track.clampWhenFinished=true;
    track.paused=true;
    const sample = t => {
      track.time=clip.duration*t;
      mixer.update(0);
      scene.updateMatrixWorld(true);
      limbs.forEach((b,i) => assert(Math.abs(b.position.length()-lengths[i]) < .0002,
        clip.name+' changes '+b.name+' length at '+t));
      const pose = bones.flatMap(b=>b.matrixWorld.elements);
      assert(pose.every(Number.isFinite));
      for(const prop of items) {
        const scale=scene.getObjectByName(prop).scale.x;
        if(prop!==item || (action==='Wave' && t>=.2)) assert(scale<.001);
        else if(action==='Wave') assert(scale<=1.001);
        else if(action==='Draw'?t>.8:action==='Stow'?t<.1:true) assert(scale>.99);
      }
      return pose;
    };
    if (action === 'Draw' || action === 'Stow') {
      const wrist = limbs[1];
      const previous = wrist.quaternion.clone();
      for (let i = 0; i <= 60; i++) {
        sample(i / 60);
        assert(wrist.quaternion.angleTo(scene.quaternion) < .82, clip.name+' wrist bend');
        if (i) assert(previous.angleTo(wrist.quaternion) < .09, clip.name+' wrist jump');
        previous.copy(wrist.quaternion);
      }
    }
    const poses=Array.from({length:21},(_,i)=>sample(i/20));
    assert(poses[0].some((x,i)=>Math.abs(poses[10][i]-x)>.01));
    for(let i=20;i>=0;i--) assert.deepEqual(sample(i/20),poses[i]);
    track.stop();
    console.log(clip.name,'OK');
  }
}
