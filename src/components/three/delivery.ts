import * as T from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { cast, smooth } from './journey';
import { cinema } from './cinema';
import { storyEffects } from './storyEffects';
import { items } from './quangMotion';

const sockets = ['Head', 'Wrist', 'Hand'];
const reactions = ['Flutter', 'Wave', 'Hello'];
const flights = ['Flight', 'Vault', 'Dive'];
const landings = ['Brake', 'Catch', 'Scan'];
const approach = ['Scout', 'Peek', 'Glide'];

export function companion(asset: GLTF, index: number) {
  const model = asset.scene;
  const mixer = new T.AnimationMixer(model);
  const clips = ['Idle', approach[index], reactions[index], flights[index], landings[index]].map(
    (label) => {
      const a = mixer
        .clipAction(asset.animations.find((c) => c.name.endsWith('_' + label))!)
        .play();
      a.paused = true;
      return a;
    },
  );
  const socket = model.getObjectByName(sockets[index])!;
  const target = new T.Vector3();
  function pose(t: number, join: number, still: boolean, satellite = false) {
    model.rotation.z = 0;
    const enter = smooth(t, 0, 0.26);
    const greet = smooth(t, 0.53, 0.72);
    const exit = 1 - smooth(t, 0.86, 1);
    const scale =
      join > 0 ? join * [0.69, 0.81, 0.71][index] : enter * exit * [0.93, 1.05, 0.95][index];
    model.visible = scale > 0.001;
    if (!model.visible && (t === 0 || t === 1)) return;
    const beat = still ? 0.32 : t;
    // Independent Blender clips share a single deterministic scrub clock.
    const crossing = !still && !join;
    const air = !crossing ? 0 : satellite ? 1 : 1 - smooth(t, 0.29, 0.39);
    const land = !crossing || satellite ? 0 : (1 - air) * (1 - smooth(t, 0.62, 0.76));
    const base = 1 - air - land;
    const weights = [0.12 * base, 0.88 * (1 - greet) * base, 0.88 * greet * base, air, land];
    const times = [
      beat,
      beat,
      smooth(beat, 0.5, 1),
      satellite ? smooth(t, 0.04, 0.94) : T.MathUtils.clamp(t / 0.39, 0, 1),
      index === 0 ? smooth(t, 0.28, 0.54) : smooth(t, 0.39, 0.83),
    ];
    clips.forEach((a, i) => {
      a.weight = weights[i];
      a.time = a.getClip().duration * times[i];
    });
    mixer.update(0);
    model.scale.setScalar(scale);
    model.rotation.y = [-0.28, 0.28, 0.16][index] + 0.12 * Math.sin(beat * Math.PI);
    if (join > 0)
      model.position.set([-2.69, -1.16, 2.21][index], [-1.46, -1.61, -1.35][index], 0.4);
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
  return { model, pose, receive, mixer, socket };
}

export type Friend = ReturnType<typeof companion>;

// Restore sampled transforms before the mixer runs. Three skips identical keyframes.
export function delivery(hero: T.Group, glow: T.PointLight, scene: T.Scene) {
  const fly = cinema(scene);
  const effects = storyEffects(scene);
  const props = items.map((k) => hero.getObjectByName(k)!);
  const saved = props.map((node) => ({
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
    mobile = false,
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
      if (index === 3 && i === 2 && !still && t > 0.04 && t < 0.94) friend.pose(t, 0, false, true);
      else if (index !== i && (!finale || together === 0)) friend.model.visible = false;
      else friend.pose(finale ? 0.5 + 0.5 * t : t, together, still);
      if (finale && together > 0 && !still) {
        const arc = Math.sin(Math.PI * together);
        friend.model.position.x += (i === 2 ? 1 : -1) * arc * 0.56;
        friend.model.position.y += arc * (i === 1 ? 0.45 : 0.94);
        friend.model.rotation.z = (i - 1) * arc * 0.29;
      }
    }
    fly(index, t, still ? undefined : friends[cast[index === 3 ? 2 : index]]?.model, mobile);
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
    effects(index, t, index >= 0 && index < 3 && !still ? props[index] : undefined);
    props[2].getWorldPosition(glow.position);
    glow.intensity = props[2].scale.x * 0.17;
  }
  return { restore, place, props };
}
