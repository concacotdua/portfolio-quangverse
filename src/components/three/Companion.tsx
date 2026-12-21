import { useEffect, useRef } from 'react';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

type CompanionName = 'kingfisher' | 'otter' | 'cuttlefish';

const gestures = {
  kingfisher: ['Scout', 'Flutter'],
  otter: ['Peek', 'Wave'],
  cuttlefish: ['Glide', 'Hello'],
} as const;

export function Companion({ name }: { name: CompanionName }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1.64, 1.64, 1.64, -1.64, .1, 30);
    camera.position.set(0,.42,7);
    camera.lookAt(0,0,0);
    scene.add(new T.HemisphereLight(0xfff4e2,0xaac6ef,1.5));
    const key = new T.DirectionalLight(0xffe4c3,2.6);
    key.position.set(-3,4,4);
    const rim = new T.DirectionalLight(0x56ddff,4);
    rim.position.set(3,3,-4);
    scene.add(key,rim);
    const pivot = new T.Group();
    scene.add(pivot);
    let renderer: T.WebGLRenderer | undefined;
    let model: T.Group | undefined;
    let loading = false;
    let removed = false;
    let visible = false;
    let frame = 0;
    let last = -100;
    let turn = 0;
    let mixer: T.AnimationMixer;
    let idle: T.AnimationAction, scroll: T.AnimationAction, react: T.AnimationAction;
    let triggered = -Infinity;
    const dispose = (group: T.Group) => group.traverse(obj => {
      if (obj instanceof T.Mesh) {
        if (obj instanceof T.SkinnedMesh) obj.skeleton.dispose();
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    function draw(now: number) {
      if (!renderer || !visible || !model) return;
      if (!motion.matches) frame = requestAnimationFrame(draw);
      if (!motion.matches && now - last < 32) return;
      const dt = Math.min(.065, (now - last) / 1000);
      last = now;
      const rect = el.getBoundingClientRect();
      const phase = (innerHeight / 2 - rect.top - rect.height / 2) / (innerHeight + rect.height);
      const progress = T.MathUtils.clamp(.5 + phase, 0, 1);
      // Sample both gestures explicitly so reversing Lenis never queues another clip.
      const elapsed = (now - triggered) / 1000;
      const duration = react.getClip().duration;
      const response = motion.matches ? 0 : T.MathUtils.smoothstep(Math.min(elapsed, duration - elapsed), 0, .24);
      const scrub = motion.matches ? 0 : .62 * Math.sin(progress * Math.PI) * (1 - response);
      scroll.time = progress * scroll.getClip().duration;
      react.time = T.MathUtils.clamp(elapsed, 0, duration);
      react.weight = response;
      scroll.weight = scrub;
      idle.weight = 1 - response - scrub;
      if (motion.matches) idle.time = 0;
      mixer.update(motion.matches ? 0 : dt);
      const base = name === 'kingfisher' ? -.32 : -.16;
      pivot.rotation.y = motion.matches ? base : base + phase * .8 + turn;
      if (name === 'kingfisher') {
        // Reserve room on the left for the long primary feathers at full extension.
        pivot.scale.setScalar(1 - .09 * response);
        pivot.position.x = .12 * response;
      }
      renderer.render(scene,camera);
    }
    function start() {
      cancelAnimationFrame(frame);
      if (visible && model) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible || loading) return start();
      loading = true;
      try {
        renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        el.hidden = true;
        return;
      }
      renderer.setSize(420,420,false);
      el.appendChild(renderer.domElement);
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('/'+name+'.glb', asset => {
        if (removed) return dispose(asset.scene);
        model = asset.scene;
        mixer = new T.AnimationMixer(model);
        const clip = (suffix: string) => mixer.clipAction(
          asset.animations.find(a => a.name.endsWith('_' + suffix))!
        ).play();
        idle = clip('Idle');
        scroll = clip(gestures[name][0]);
        react = clip(gestures[name][1]);
        scroll.paused = react.paused = true;
        model.updateMatrixWorld(true);
        const center = new T.Box3().setFromObject(model).getCenter(new T.Vector3());
        model.position.sub(center);
        pivot.add(model);
        start();
      }, undefined, () => { el.hidden = true; });
    }, {rootMargin:'100px'});
    const point = (event: PointerEvent) => {
      if (!motion.matches) turn = (event.offsetX / el.clientWidth - .5) * .85;
    };
    const greet = () => {
      if (model && !motion.matches) triggered = performance.now();
    };
    const reset = () => { turn = 0; };
    el.addEventListener('pointerenter',greet);
    el.addEventListener('click',greet);
    el.addEventListener('pointermove',point);
    el.addEventListener('pointerleave',reset);
    motion.addEventListener('change',start);
    observer.observe(el);
    return () => {
      removed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener('pointerenter',greet);
      el.removeEventListener('click',greet);
      mixer?.stopAllAction();
      el.removeEventListener('pointermove',point);
      el.removeEventListener('pointerleave',reset);
      motion.removeEventListener('change',start);
      if (model) dispose(model);
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [name]);
  return <div ref={host} aria-hidden="true" data-companion={name}
    className="mx-auto aspect-square w-40 shrink-0 sm:mx-0 sm:w-44 lg:w-56 lg:mr-[clamp(0px,calc(50rem_-_50vw),12rem)] [&>canvas]:w-full" />;
}
