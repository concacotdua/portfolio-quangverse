import * as T from 'three';
import { buildLandscapes, skyline } from './landscape';
import { strandVertex, strandFragment, skyVertex, skyFragment } from './environmentShaders';
import { smooth } from './journey';

// Driven by MiniQuang's frame loop so a camera change and its wake land together.
const worlds = ['signature', 'terrain', 'routes', 'chip', 'orbit', 'sunset'];
export function createEnvironment(panel: HTMLElement, foreground: HTMLCanvasElement) {
  const backdrop = document.getElementById('story-background')!;
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  canvas.className = 'story-world';
  canvas.dataset.testid = 'story-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const scheme = matchMedia('(prefers-color-scheme: light)');
  const scene = new T.Scene(),
    camera = new T.Camera(),
    texture = skyline();
  const uniforms = {
    skylineMap: { value: texture },
    center: { value: new T.Vector2() },
    scale: { value: new T.Vector2() },
    actor: { value: new T.Vector2() },
    cursor: { value: new T.Vector2(99, 99) },
    lightMode: { value: 0 },
    energy: { value: 0 },
    clockTime: { value: 0 },
    stage: { value: 0 },
    phase: { value: 0 },
    warp: { value: 0 },
    density: { value: 1 },
    intro: { value: 0 },
    mobile: { value: 0 },
    sunProgress: { value: 0 },
    orbitProgress: { value: 0 },
    terrainProgress: { value: 0 },
  };
  function shader(vertexShader: string, fragmentShader: string, dots = false) {
    return new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      defines: dots ? { DOTS: 1 } : {},
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
  }
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), shader(skyVertex, skyFragment));
  const lines = new T.LineSegments(new T.BufferGeometry(), shader(strandVertex, strandFragment));
  const dust = new T.Points(new T.BufferGeometry(), shader(strandVertex, strandFragment, true));
  [sky, lines, dust].forEach((obj, i) => {
    obj.frustumCulled = false;
    obj.renderOrder = i;
    scene.add(obj);
  });
  let wide: boolean | undefined,
    last = -Infinity,
    first = -1,
    dpr = 1,
    mouseX = -999,
    mouseY = -999;
  let cx = 0,
    cy = 0,
    radius = 1,
    sceneTop = 0,
    sceneHeight = 1;
  const projected = new T.Vector3();
  const abort = new AbortController();
  const { signal } = abort;
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') {
        mouseX = e.clientX;
        mouseY = e.clientY;
      }
    },
    { passive: true, signal },
  );
  document.addEventListener(
    'pointerleave',
    () => {
      mouseX = -999;
    },
    { signal },
  );
  function resize(desktop: boolean, height: number, quality: number) {
    if (wide !== desktop) {
      wide = desktop;
      uniforms.mobile.value = Number(!wide);
      lines.geometry.dispose();
      dust.geometry.dispose();
      lines.geometry = buildLandscapes(!wide);
      dust.geometry = new T.BufferGeometry();
      for (const [name, attr] of Object.entries(lines.geometry.attributes))
        dust.geometry.setAttribute(name, attr);
      void renderer.compileAsync(scene, camera).catch(() => {});
      if (wide) backdrop.append(canvas);
      else panel.insertBefore(canvas, foreground);
    }
    dpr =
      Math.min(
        devicePixelRatio,
        wide ? 1.15 : 1.5,
        Math.sqrt((wide ? 1350000 : 280000) / (innerWidth * height)),
      ) * quality;
    if (canvas.width !== Math.round(innerWidth * dpr) || canvas.height !== Math.round(height * dpr))
      renderer.setSize(Math.round(innerWidth * dpr), Math.round(height * dpr), false);
    uniforms.density.value = dpr * (wide ? 1 : 0.78);
  }
  function update(
    now: number,
    index: number,
    t: number,
    actor: T.Object3D | undefined,
    cam: T.Camera,
    x: number,
    y: number,
    w: number,
    h: number,
    speed: number,
  ) {
    uniforms.warp.value = speed;
    const s = index + 1;
    uniforms.stage.value = s + (s < 5 ? smooth(t, 0.82, 1) : 0);
    uniforms.phase.value = t;
    uniforms.sunProgress.value = s === 5 ? t : 0;
    uniforms.orbitProgress.value = s === 4 ? t : 0;
    uniforms.terrainProgress.value = s === 1 ? t : 0;
    cx = x + w * 0.5;
    cy = y + h * 0.5;
    sceneTop = wide ? 0 : y;
    sceneHeight = wide ? innerHeight : h;
    radius = wide ? Math.min(w * 0.85, innerHeight * 0.46) : Math.min(innerWidth * 0.36, h * 0.53);

    uniforms.scale.value.set((2 * radius) / innerWidth, (2 * radius) / sceneHeight);
    uniforms.center.value.set((2 * cx) / innerWidth - 1, 1 - (2 * (cy - sceneTop)) / sceneHeight);
    uniforms.energy.value = 0;
    if (actor) {
      actor.getWorldPosition(projected).project(cam);
      uniforms.actor.value.set(
        (projected.x * w * (wide ? 0.68 : 0.5)) / radius,
        (projected.y * h * (wide ? 0.65 : 0.5)) / radius,
      );
      uniforms.energy.value =
        (s === 1 ? smooth(t, 0, 0.16) : smooth(t, 0.38, 0.7)) * (1 - smooth(t, 0.82, 0.92));
    }
    if (canvas.dataset.world !== worlds[s]) canvas.dataset.world = worlds[s];
    paint(now, true);
  }
  function paint(now: number, moving: boolean) {
    if (now - last < (moving ? 15 : wide ? 48 : 80)) return;
    if (first < 0) first = now;
    last = now;
    if (!moving) uniforms.warp.value *= 0.65;
    uniforms.intro.value = smooth(now - first, 0, 1050);
    uniforms.clockTime.value = (now - first) * 0.001;
    uniforms.lightMode.value = Number(scheme.matches);
    uniforms.cursor.value.set((mouseX - cx) / radius, (cy - mouseY) / radius);
    renderer.render(scene, camera);
  }
  function dispose() {
    abort.abort();
    texture.dispose();
    for (const obj of [sky, lines, dust]) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
    canvas.remove();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  return { resize, update, paint, dispose };
}
