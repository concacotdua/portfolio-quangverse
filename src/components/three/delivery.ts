import * as T from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { cast, smooth } from './journey';
import { storyEffects } from './storyEffects';
import { items } from './quangMotion';

const sockets = ['Head', 'Wrist', 'Hand'];
const reactions = ['Flutter', 'Wave', 'Hello'];
const approach = ['Scout', 'Peek', 'Glide'];

export function companion(asset: GLTF, index: number) {
  const model = asset.scene;
  const mixer = new T.AnimationMixer(model);
  const clips = ['Idle', approach[index], reactions[index]].map((label) => {
    const a = mixer.clipAction(asset.animations.find((c) => c.name.endsWith('_' + label))!).play();
    a.paused = true;
    return a;
  });
  const socket = model.getObjectByName(sockets[index])!;
  const target = new T.Vector3();
  function pose(t: number, join: number, still: boolean) {
    const enter = smooth(t, 0, 0.26);
    const greet = smooth(t, 0.53, 0.72);
    const exit = 1 - smooth(t, 0.86, 1);
    const scale =
      join > 0 ? join * [0.69, 0.81, 0.71][index] : enter * exit * [0.93, 1.05, 0.95][index];
    model.visible = scale > 0.001;
    if (!model.visible) return;
    const beat = still ? 0.32 : t;
    clips.forEach((a, i) => {
      a.weight = i === 0 ? 0.12 : 0.88 * (i === 1 ? 1 - greet : greet);
      a.time = a.getClip().duration * (i === 2 ? smooth(beat, 0.5, 1) : beat);
    });
    mixer.update(0);
    model.scale.setScalar(scale);
    model.rotation.y = [-0.28, 0.28, 0.16][index] + 0.12 * Math.sin(beat * Math.PI);
    if (join > 0)
      model.position.set([-2.63, -1.08, 2.21][index], [-1.46, -1.61, -1.35][index], 0.4);
    else
      model.position.set(
        [-1.92, -1.84, -1.86][index] - 0.2 * (1 - enter) + 0.17 * greet,
        -1.49 + (index === 0 ? 0.36 * Math.sin(Math.PI * t) : 0.04),
        0.05,
      );
  }
  function receive() {
    // Blender's local bone Y axis points up. Meet the beak or raised paw.
    if (index === 0) return socket.localToWorld(target.set(1.19, 0.49, 0.29));
    socket.getWorldPosition(target);
    target.x += index === 1 ? 0.29 : 0.04;
    target.y += index === 1 ? 0.24 : 0.36;
    target.z += 0.25;
    return target;
  }
  return { model, pose, receive, mixer };
}

export type Friend = ReturnType<typeof companion>;

// Restore sampled transforms before the mixer runs. Three skips identical keyframes.
export function delivery(hero: T.Group, glow: T.PointLight, scene: T.Scene) {
  const effects = storyEffects(scene);
  const props = items.map((k) => hero.getObjectByName(k)!);
  const wave = ['UpperR', 'ForearmR', 'HandR'].map((k) => hero.getObjectByName(k)!);
  const saved = [...props, ...wave].map((node) => ({
    node,
    p: node.position.clone(),
    q: node.quaternion.clone(),
    s: node.scale.clone(),
  }));
  const restore = () =>
    saved.forEach(({ node, p, q, s }) => {
      node.position.copy(p);
      node.quaternion.copy(q);
      node.scale.copy(s);
    });
  const start = new T.Vector3();
  function place(
    index: number,
    t: number,
    friends: Partial<Record<(typeof cast)[number], Friend>>,
    still: boolean,
  ) {
    saved.forEach(({ node, p, q, s }) => {
      p.copy(node.position);
      q.copy(node.quaternion);
      s.copy(node.scale);
    });
    const finale = index === 4;
    const together = finale ? smooth(t, 0, 0.42) : 0;
    const travel =
      index < 0
        ? 0
        : index === 0
          ? smooth(t, 0, 0.28)
          : index < 3
            ? 1
            : index === 3
              ? 1 - smooth(t, 0, 0.28)
              : 0;
    const pass = index >= 0 && index < 3 ? smooth(t, 0.44, 0.71) : 0;
    const stack = index === 3 ? smooth(t, 0, 0.19) * (1 - smooth(t, 0.87, 1)) : 0;
    const size = 1 - 0.14 * travel - 0.27 * together - 0.22 * stack;
    hero.scale.setScalar(size);
    hero.position.set(
      0.15 + 1.22 * travel + 0.22 * together + 1.08 * stack,
      -1.96 * size - 0.04 * travel - 0.16 * together,
      0,
    );
    hero.rotation.y =
      -0.12 - 0.26 * travel + 0.15 * pass * (1 - smooth(t, 0.84, 1)) + 0.15 * together;
    for (let i = 0; i < cast.length; i++) {
      const friend = friends[cast[i]];
      if (!friend) continue;
      if (index !== i && (!finale || together === 0)) friend.model.visible = false;
      else friend.pose(finale ? 0.5 + 0.5 * t : t, together, still);
    }
    if (index >= 0 && index < 3) {
      const friend = friends[cast[index]];
      const prop = props[index];
      if (friend && pass > 0 && t < 0.92) {
        prop.getWorldPosition(start);
        start.lerp(friend.receive(), pass);
        start.y += 0.78 * Math.sin(pass * Math.PI);
        start.z += 0.34 * Math.sin(pass * Math.PI);
        prop.position.copy(prop.parent!.worldToLocal(start));
        prop.scale.multiplyScalar(
          (1 + 0.38 * Math.sin(pass * Math.PI)) * (1 - smooth(t, 0.84, 0.92)),
        );
        prop.rotateZ(0.46 * Math.sin(pass * Math.PI));
      }
    }
    if (index >= 0 && index < 3 && t >= 0.92) props[index].scale.setScalar(0);
    if (index === 3) props[2].scale.multiplyScalar(smooth(t, 0, 0.19));
    if (finale) {
      props[2].scale.multiplyScalar(1 - smooth(t, 0, 0.18));
      const lift = smooth(t, 0.1, 0.52);
      const swing = still ? 0 : Math.sin(5 * Math.PI * t);
      wave[0].rotateY(0.89 * lift);
      wave[1].rotateY((0.62 + 0.24 * swing) * lift);
      wave[2].rotateY((0.26 + 0.24 * swing) * lift);
    }
    effects(index, t, index >= 0 && index < 3 && !still ? props[index] : undefined);
    props[2].getWorldPosition(glow.position);
    glow.intensity = props[2].scale.x * 0.17;
  }
  return { restore, place };
}
