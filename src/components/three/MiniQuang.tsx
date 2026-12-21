import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as T from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { scrollState, scrollToChapter } from '../../hooks/useScrollStory';
import { PROFILE, type Lang } from '../../data/profile';
import { createQuangMotion, items } from './quangMotion';
import { cast, journeyAt, measureStops, pageTop, sampleAt, smooth } from './journey';
import { companion, delivery, type Friend } from './delivery';

const labels = {
  vi: ['Bản đồ GIS', 'Kiện hàng', 'Chip AI'],
  en: ['GIS map', 'Parcel', 'AI chip'],
};
const names = ['IGEO', 'Vua Thợ', 'Rust & AI'];
const technologies = ['React · SEO', 'Rust · SQL', 'Docker · AI'];
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

function release(model: T.Object3D) {
  model.traverse((obj) => {
    if (obj instanceof T.Mesh || obj instanceof T.Line) {
      if (obj instanceof T.SkinnedMesh) obj.skeleton.dispose();
      obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.normalMap?.dispose();
      obj.material.dispose();
    }
  });
}

export function MiniQuang({ lang }: { lang: Lang }) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const actor = useRef<ReturnType<typeof createQuangMotion> | null>(null);
  const [selected, select] = useState(2);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [chapter, setChapter] = useState(-1);
  const [skill, setSkill] = useState(0);
  const invalidate = useRef(() => {});

  useEffect(() => {
    const el = host.current!,
      panel = stage.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
    camera.position.set(0, 0.54, 10);
    camera.lookAt(0, 0, 0);
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    const canvas = renderer.domElement;
    canvas.className = 'absolute inset-0 h-full w-full';
    panel.prepend(canvas);
    scene.add(new T.HemisphereLight(0xfff4ea, 0xabadcd, 1.23));
    for (const [color, intensity, x, y, z] of [
      [0xffe0bc, 2.45, -4, 5, 4],
      [0x69dfff, 4, 3, 3, -4],
      [0xffbf85, 2.7, -4, 2, -3],
    ]) {
      const light = new T.DirectionalLight(color, intensity);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const glow = new T.PointLight(0x35ffda, 0.22, 1.1);
    scene.add(glow);
    let disposed = false,
      raf = 0,
      previous = 0,
      dirty = true,
      lastY = -1,
      lastChapter = -2,
      lastSkill = -1,
      lastItem = -1;
    let px = 0,
      py = 0,
      wide = false,
      left = 0,
      top = 0,
      width = 0,
      height = 0,
      dock = 0;
    let starts: number[] = [],
      skillTops: number[] = [];
    const friends: Partial<Record<(typeof cast)[number], Friend>> = {};
    const loading = new Set<number>();
    function preload(i: number) {
      if (loading.has(i)) return;
      loading.add(i);
      const name = cast[i];
      loader.load(
        '/' + name + '.glb',
        (asset) => {
          if (disposed) return release(asset.scene);
          const friend = companion(asset, i);
          friends[name] = friend;
          friend.model.visible = false;
          scene.add(friend.model);
          dirty = true;
        },
        undefined,
        () => console.warn('Could not load', name),
      );
    }
    const measure = () => {
      wide = innerWidth >= 1024;
      const rect = el.getBoundingClientRect();
      left = rect.left;
      top = pageTop(el);
      width = rect.width;
      height = rect.height;
      dock = wide ? Math.min(width * 0.86, innerHeight * 0.73) : Math.min(184, innerHeight * 0.23);
      const pixels = Math.min(devicePixelRatio, wide ? 1.45 : 1.25);
      const side = Math.round(
        Math.max(width, height, wide ? width : Math.min(420, innerWidth)) * pixels,
      );
      if (canvas.width !== side) renderer.setSize(side, side, false);
      document.documentElement.style.setProperty('--story-offset', (wide ? 64 : dock + 72) + 'px');
      starts = measureStops();
      skillTops = Array.from(document.querySelectorAll<HTMLElement>('[data-skill]'), pageTop);
      dirty = true;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    resize.observe(el);
    const abort = new AbortController();
    const { signal } = abort;
    window.addEventListener('resize', measure, { signal });
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        px = (e.clientX / innerWidth) * 2 - 1;
        py = (e.clientY / innerHeight) * 2 - 1;
        if (!motion.matches && lastChapter < 0) dirty = true;
      },
      { signal, passive: true },
    );
    measure();
    invalidate.current = () => {
      dirty = true;
    };
    motion.addEventListener('change', invalidate.current, { signal });
    function wake() {
      cancelAnimationFrame(raf);
      if (!document.hidden && actor.current) {
        dirty = true;
        raf = requestAnimationFrame(draw);
      }
    }
    document.addEventListener('visibilitychange', wake, { signal });
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        cancelAnimationFrame(raf);
        setReady(false);
        setFailed(true);
      },
      { signal },
    );
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        setFailed(false);
        setReady(true);
        wake();
      },
      { signal },
    );
    // Measure RAF cadence independently of our own render cap. Only drop to
    // half rate after sustained contention, then probe full speed again.
    let lastTick = 0, slowFrames = 0, easeUntil = 0;
    let rig: ReturnType<typeof delivery>;
    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      const y = scrollState.y;
      const still = motion.matches;
      const dt = now - previous;
      const interval = now - lastTick;
      lastTick = now;
      if (!wide && !still && y !== lastY && now > easeUntil && interval < 150) {
        slowFrames = Math.max(0, slowFrames + (interval > 24 ? 2 : -1));
        if (slowFrames >= 12) {
          easeUntil = now + 3000;
          slowFrames = 0;
        }
      }
      if (dt < (!wide && now < easeUntil ? 32 : 15.5)) return;
      if (
        !dirty &&
        y === lastY &&
        (still || lastChapter >= 0 || dt < 32 || (!wide && y >= top + height + 44))
      )
        return;
      const { index, t } = journeyAt(y, starts);

      dirty = false;
      previous = now;
      lastY = y;
      if (index !== lastChapter) {
        setChapter(index);
        lastChapter = index;
      }
      for (let i = 0; i < 3; i++) if (y + innerHeight * 1.55 >= starts[i]) preload(i);
      const compact = smooth(
        y,
        Math.max(0, top - 72),
        Math.max(0, top - 72) + Math.min(290, height * 0.75),
      );
      const aspect = wide ? width : Math.min(420, innerWidth);
      const w = T.MathUtils.lerp(width, aspect, compact);
      const h = T.MathUtils.lerp(height, dock, compact);
      const x = wide ? left : (innerWidth - w) * 0.5;
      const pad = wide ? Math.max(76, (innerHeight - dock) / 2) : 66;
      const z = wide ? T.MathUtils.lerp(top, pad, compact) : Math.max(pad, top - y);
      panel.style.transform = 'translate3d(' + x + 'px,' + z + 'px,0)';
      panel.style.width = w + 'px';
      panel.style.height = h + 'px';
      panel.style.setProperty('--dock', String(wide ? 0 : compact));
      const phase = still ? (index === 4 ? 1 : 0.74) : t;
      const stack = index === 3 ? smooth(phase, 0, 0.19) * (1 - smooth(phase, 0.87, 1)) : 0;
      panel.style.setProperty('--stack', String(stack));

      panel.inert = index === 3 && stack < 0.1;
      const duo =
        index < 0
          ? 0
          : index === 0
            ? smooth(phase, 0, 0.24)
            : index < 3
              ? 1
              : index === 3
                ? 1 - smooth(phase, 0, 0.32) + stack * 0.76
                : smooth(phase, 0, 0.4);
      const viewWidth = 4 + (index === 4 ? 2.88 : 2.1) * duo;
      const vertical = Math.max(wide || index < 0 || index > 2 ? 4.34 : 5.14, (viewWidth * h) / w);
      const shift = !wide && index >= 0 && index < 3 ? 0.23 : 0;
      camera.top = vertical / 2 - shift;
      camera.bottom = -vertical / 2 - shift;
      camera.right = (vertical * 0.5 * w) / h;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      const sample = index < 0 ? null : sampleAt(index, phase);
      rig.restore();
      const active = actor.current!.update(
        Math.min(0.08, dt / 1000),
        sample,
        index < 0 ? px : 0,
        index < 0 ? py : 0,
        still,
      );
      if (active !== lastItem) {
        lastItem = active;
        select(active);
      }
      rig.place(index, phase, friends, still);
      if (index === 3) {
        const focus = skillTops.reduce((v, n, i) => (y + innerHeight * 0.58 >= n ? i : v), 0);
        if (focus !== lastSkill) {
          lastSkill = focus;
          setSkill(focus);
        }
      }
      renderer.render(scene, camera);
    }
    loader.load(
      '/mini-quang.glb',
      (asset) => {
        if (disposed) return release(asset.scene);
        scene.add(asset.scene);
        actor.current = createQuangMotion(asset.scene, asset.animations);
        rig = delivery(asset.scene, glow, scene);
        if (!motion.matches && scrollState.y < 40)
          canvas.animate(
            [
              { opacity: 0, transform: 'translateY(-8%) scale(.76)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 520, easing: 'cubic-bezier(.18,.76,.25,1)' },
          );
        setReady(true);
        wake();
      },
      undefined,
      (err) => {
        console.error(err);
        setFailed(true);
        setReady(false);
      },
    );
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      abort.abort();
      resize.disconnect();
      document.documentElement.style.removeProperty('--story-offset');
      actor.current = null;
      release(scene);
      renderer.dispose();
      canvas.remove();
    };
  }, []);
  const controls =
    ready &&
    labels[lang].map((label, i) => (
      <button
        key={items[i]}
        type="button"
        aria-pressed={selected === i}
        onClick={() => {
          actor.current?.play(i);
          select(i);
          invalidate.current();
        }}
        className="pointer-events-auto min-h-11 cursor-pointer border-b border-transparent py-2 font-mono text-xs text-zinc-400 hover:text-white aria-pressed:border-emerald-300 aria-pressed:text-emerald-300"
      >
        {label}
      </button>
    ));
  return (
    <>
      <div className="relative mx-auto mb-7 w-full max-w-[242px] lg:mb-0 lg:max-w-none">
        <div
          ref={host}
          className="relative aspect-[9/10] w-full"
          role="img"
          aria-label={'Mini Quang · ' + labels[lang][selected]}
        >
          {failed ? (
            <img
              className="absolute inset-0 h-full w-full object-contain"
              src="/mini-quang.webp"
              alt=""
            />
          ) : (
            <img
              className={
                'absolute left-1/2 top-[32%] aspect-square w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full motion-safe:transition-opacity motion-safe:duration-300 ' +
                (ready ? 'opacity-0' : '')
              }
              src={PROFILE.avatar}
              alt=""
            />
          )}
        </div>
        <div className="hero-items flex min-h-11 justify-center gap-4 lg:hidden">{controls}</div>
      </div>
      {createPortal(
        <div
          ref={stage}
          data-journey={chapter}
          className="journey-stage pointer-events-none fixed left-0 top-0 z-30"
          hidden={!ready}
        >
          {chapter < 0 && (
            <div className="hero-items absolute inset-x-0 top-full hidden min-h-11 justify-center gap-4 lg:flex">
              {controls}
            </div>
          )}
          {chapter >= 0 && chapter < 3 && (
            <div className="absolute inset-x-0 bottom-0 text-center font-mono text-[10px] tracking-wider text-emerald-200 lg:-bottom-3 lg:text-xs">
              {names[chapter]} · {labels[lang][chapter]}
            </div>
          )}
          {chapter === 3 && (
            <div className="skill-graph absolute left-[9%] top-1/2 flex -translate-y-1/2 flex-col items-start gap-1 lg:gap-5">
              {technologies.map((tech, i) => (
                <button
                  key={tech}
                  type="button"
                  aria-pressed={skill === i}
                  aria-label={PROFILE.skills[i].category[lang]}
                  onClick={() => scrollToChapter('skill-' + i)}
                  className={
                    'pointer-events-auto cursor-pointer border-l-2 bg-[#07090e]/90 px-2 py-2 font-mono text-[10px] lg:text-xs ' +
                    (skill === i
                      ? 'border-emerald-300 text-emerald-300'
                      : 'border-transparent text-zinc-300')
                  }
                >
                  {tech}
                </button>
              ))}
            </div>
          )}
        </div>,
        document.body,
      )}
    </>
  );
}
