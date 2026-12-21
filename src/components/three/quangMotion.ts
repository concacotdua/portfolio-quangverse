import { AnimationClip, AnimationMixer, Group, LoopOnce } from 'three';

import type { Sample } from './journey';
export const items = ['Map', 'Parcel', 'Chip'];
const gestures = ['Inspect', 'Offer', 'Spin'];

export function createQuangMotion(model: Group, clips: AnimationClip[]) {
  const mixer = new AnimationMixer(model);
  const actions = new Map(
    clips.map((clip) => {
      const action = mixer.clipAction(clip);
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      return [clip.name, action];
    }),
  );
  const head = model.getObjectByName('Head')!;
  const sampledHead = head.quaternion.clone();

  model.rotation.y = -0.12;
  let current = '';
  let manual: { from: number; to: number; elapsed: number } | null = null;
  let held = 2;

  let idle = 0;

  function play(to: number) {
    manual = { from: held, to, elapsed: held === to ? 1.27 : 0 };
  }

  function update(dt: number, story: Sample | null, px: number, py: number, still: boolean) {
    if (story) {
      manual = null;
      idle = 0;
    }
    let sample: Sample = story ?? { item: 2, action: 'Idle', phase: 0 };
    if (manual) {
      manual.elapsed += dt;
      const { from, to, elapsed } = manual;
      if (elapsed < 0.57) sample = { item: from, action: 'Stow', phase: elapsed / 0.57 };
      else if (elapsed < 1.27) sample = { item: to, action: 'Draw', phase: (elapsed - 0.57) / 0.7 };
      else if (elapsed < 2.47)
        sample = { item: to, action: gestures[to], phase: (elapsed - 1.27) / 1.2 };
      else sample = { item: to, action: 'Idle', phase: ((elapsed - 2.47) % 3) / 3 };
    } else if (!story) {
      idle += dt;
      sample = { item: 2, action: 'Idle', phase: (idle % 3) / 3 };
    }
    if (still && !story) sample = { item: manual?.to ?? 2, action: 'Idle', phase: 0 };
    held = sample.item;
    const key = 'MQ_' + sample.action + '_' + items[held];
    const action = actions.get(key)!;
    head.quaternion.copy(sampledHead);
    if (current !== key) {
      actions.get(current)?.stop();
      action.reset().play();
      action.paused = true;
      current = key;
    }
    action.time = sample.phase * action.getClip().duration;
    mixer.update(0);
    sampledHead.copy(head.quaternion);
    // Offset the sampled pose only after evaluating the clip.
    head.rotateZ(px * 0.2);
    head.rotateX(py * 0.1);

    return manual?.to ?? held;
  }
  return { play, update };
}
