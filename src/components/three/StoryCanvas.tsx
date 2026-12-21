import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { scrollState as sharedScrollState } from '../../hooks/useScrollStory';

export interface ScrollStateLike {
  progress: number;
  velocity: number;
  chapter: number;
}

export interface StoryCanvasProps {
  scrollState?: ScrollStateLike;
  className?: string;
}

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// Deterministic PRNG so the sculpture is identical & art-directed on every load
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. Volumetric GLSL Aurora / Gradient Fog Backdrop Shader
// ============================================================================
const AURORA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.04;

    // Ultra-slow organic aurora FBM
    vec2 q = vec2(fbm(uv * 2.2 + vec2(t, t * 0.5)), fbm(uv * 2.2 + vec2(-t * 0.4, t * 0.7)));
    float f = fbm(uv * 2.6 + q * 1.15);

    // Per-act color mood palette: Deep Teal -> Emerald -> Indigo -> Midnight
    vec3 c0 = vec3(0.03, 0.20, 0.28); // Act 0: Deep Teal
    vec3 c1 = vec3(0.03, 0.24, 0.20); // Act 1: Emerald
    vec3 c2 = vec3(0.09, 0.11, 0.30); // Act 2: Indigo
    vec3 c3 = vec3(0.03, 0.06, 0.14); // Act 3-4: Midnight

    float w1 = smoothstep(0.18, 0.42, uProgress);
    float w2 = smoothstep(0.48, 0.72, uProgress);
    float w3 = smoothstep(0.76, 0.96, uProgress);

    vec3 mood = mix(c0, c1, w1);
    mood = mix(mood, c2, w2);
    mood = mix(mood, c3, w3);

    vec3 baseBg = vec3(0.008, 0.022, 0.055);
    float radial = smoothstep(1.15, 0.12, length(uv - vec2(0.55, 0.42)));
    float auroraBand = smoothstep(0.32, 0.78, f) * radial;

    vec3 col = mix(baseBg, mood, auroraBand * 0.72);
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ============================================================================
// 2. GPU Particle Morphing Sculpture Shaders (~1,800 soft-glow GLSL points)
// ============================================================================
const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute vec3 aPos3;
  attribute float aSeed;
  attribute float aSize;

  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;

  varying float vColorMix;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    // Smooth, heavily-damped act weights across 4 sculptural states
    float m01 = smoothstep(0.16, 0.34, uProgress);
    float m12 = smoothstep(0.46, 0.64, uProgress);
    float m23 = smoothstep(0.74, 0.92, uProgress);

    vec3 p = mix(position, aPos1, m01);
    p = mix(p, aPos2, m12);
    p = mix(p, aPos3, m23);

    // Subtle organic breathing & harmonic wave (never frantic)
    float breath = sin(uTime * 0.55 + aSeed * 6.2831) * 0.08;
    p.y += breath;
    p.x += cos(uTime * 0.38 + aSeed * 12.566) * 0.04;

    // Calm luminous energy pulse in Act 2 (Rust & AI fluid ribbon)
    float act2Focus = smoothstep(0.42, 0.62, uProgress) * (1.0 - smoothstep(0.74, 0.92, uProgress));
    float wavePulse = 0.5 + 0.5 * sin(uTime * 1.4 - aSeed * 18.0);
    vPulse = act2Focus * wavePulse;

    // Color mix driven by elevation/depth + act progression
    vColorMix = clamp((p.y + 2.2) / 4.8 + aSeed * 0.18, 0.0, 1.0);

    // Gently soften alpha in Act 3-4 so Skills Marquee & Otter Mascot stand out cleanly
    float horizonSoften = mix(1.0, 0.52, m23);

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    float dist = max(2.5, -mvPosition.z);

    // Depth-based size attenuation
    float sizePx = aSize * uPixelRatio * (26.0 / dist) * (1.0 + vPulse * 0.35);
    gl_PointSize = clamp(sizePx, 1.5, 16.0);

    float depthFade = smoothstep(22.0, 4.5, dist);
    vAlpha = depthFade * horizonSoften * (0.68 + 0.32 * vPulse);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  varying float vColorMix;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = length(c);
    if (r > 0.5) discard;

    // Soft radial glow with crisp luminous core
    float core = exp(-r * r * 26.0);
    float halo = smoothstep(0.5, 0.05, r) * 0.55;
    float glow = core + halo;

    // Act-aware palette: Emerald-Cyan -> Sky-Mint -> Violet-Cyan -> Serene Starlight
    vec3 emerald = vec3(0.08, 0.82, 0.62);
    vec3 cyan    = vec3(0.22, 0.76, 0.98);
    vec3 indigo  = vec3(0.50, 0.56, 0.98);
    vec3 silver  = vec3(0.76, 0.88, 0.98);

    float m12 = smoothstep(0.46, 0.66, uProgress);
    float m23 = smoothstep(0.76, 0.95, uProgress);

    vec3 colLow = mix(cyan, indigo, m12);
    vec3 colHigh = mix(emerald, cyan, m12);
    vec3 col = mix(colLow, colHigh, vColorMix);
    col = mix(col, silver, m23 * 0.45 + vPulse * 0.25);

    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

const PARTICLE_COUNT = 1800;

function buildSculptureGeometry(): THREE.BufferGeometry {
  const rand = mulberry32(202604);
  const pos0 = new Float32Array(PARTICLE_COUNT * 3); // Act 0: GIS Topographic Relief
  const pos1 = new Float32Array(PARTICLE_COUNT * 3); // Act 1: 3-Layer Architectural Matrix
  const pos2 = new Float32Array(PARTICLE_COUNT * 3); // Act 2: Fluid Double-Wave Ribbon
  const pos3 = new Float32Array(PARTICLE_COUNT * 3); // Act 3-4: Serene Atmospheric Horizon
  const seeds = new Float32Array(PARTICLE_COUNT);
  const sizes = new Float32Array(PARTICLE_COUNT);

  const cols = 45;
  const rows = 40; // 45 * 40 = 1800

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    const gx = (i % cols) / (cols - 1) - 0.5;
    const gz = Math.floor(i / cols) / (rows - 1) - 0.5;
    const s = rand();
    seeds[i] = s;
    sizes[i] = 0.85 + rand() * 1.45;

    // ---------------------------------------------------------
    // Act 0: 3D Topographic Relief / GIS Contour Terrain
    // ---------------------------------------------------------
    const tx = gx * 14.0 + (rand() - 0.5) * 0.22;
    const tz = gz * 9.5 + (rand() - 0.5) * 0.22;
    const ridge = Math.sin(tx * 0.42) * Math.cos(tz * 0.48) * 1.15;
    const peak = Math.exp(-((tx - 1.8) * (tx - 1.8) + (tz + 0.6) * (tz + 0.6)) * 0.11) * 1.9;
    const valley = -Math.exp(-((tx + 2.8) * (tx + 2.8) + (tz - 1.4) * (tz - 1.4)) * 0.14) * 0.9;
    const ty = ridge + peak + valley - 0.7;
    pos0[i3] = tx;
    pos0[i3 + 1] = ty;
    pos0[i3 + 2] = tz;

    // ---------------------------------------------------------
    // Act 1: 3D Architectural Layered Matrix (3-Repo Monolith)
    // ---------------------------------------------------------
    const layer = i % 3; // 3 strata: API, Portal, CMS
    const idxInLayer = Math.floor(i / 3);
    const lCols = 25;
    const lRows = 24; // 600 per layer
    const lx = ((idxInLayer % lCols) / (lCols - 1) - 0.5) * 7.6;
    const lz = (Math.floor(idxInLayer / lCols) / (lRows - 1) - 0.5) * 5.2;
    const ly = (layer - 1) * 1.65 + (rand() - 0.5) * 0.08;
    // Slight isometric diamond rotation for architectural polish
    const isoAngle = Math.PI * 0.18;
    const cosA = Math.cos(isoAngle);
    const sinA = Math.sin(isoAngle);
    pos1[i3] = lx * cosA - lz * sinA;
    pos1[i3 + 1] = ly;
    pos1[i3 + 2] = lx * sinA + lz * cosA;

    // ---------------------------------------------------------
    // Act 2: 3D Fluid Ribbon / Double-Wave Ring (Rust & AI Core)
    // ---------------------------------------------------------
    const u = (i / PARTICLE_COUNT) * Math.PI * 2;
    const strand = (i % 2 === 0 ? 1 : -1) * 0.55;
    const ribbonW = (rand() - 0.5) * 1.1;
    const rMain = 3.55 + Math.cos(u * 2.0) * 0.55 + ribbonW * 0.45;
    const rx = Math.cos(u) * rMain;
    const rz = Math.sin(u) * rMain * 0.78;
    const ry = Math.sin(u * 3.0) * 0.95 + strand * Math.cos(u * 2.0) + ribbonW * 0.22;
    pos2[i3] = rx;
    pos2[i3 + 1] = ry + 0.15;
    pos2[i3 + 2] = rz;

    // ---------------------------------------------------------
    // Act 3-4: Serene Atmospheric Horizon / Constellation
    // ---------------------------------------------------------
    const hx = (rand() - 0.5) * 20.0;
    const hz = -3.0 - rand() * 8.5;
    const hy = (rand() - 0.5) * 6.2 + Math.sin(hx * 0.25) * 0.7;
    pos3[i3] = hx;
    pos3[i3 + 1] = hy;
    pos3[i3 + 2] = hz;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos0, 3));
  geo.setAttribute('aPos1', new THREE.BufferAttribute(pos1, 3));
  geo.setAttribute('aPos2', new THREE.BufferAttribute(pos2, 3));
  geo.setAttribute('aPos3', new THREE.BufferAttribute(pos3, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  return geo;
}

export const StoryCanvas: React.FC<StoryCanvasProps> = ({
  scrollState = sharedScrollState,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollStateRef = useRef<ScrollStateLike | undefined>(scrollState);
  scrollStateRef.current = scrollState;

  const [webglFailed, setWebglFailed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !hasWebGLSupport();
  });

  useEffect(() => {
    if (webglFailed) return;
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 1024 ? .75 : 1.15);
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x020617, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
    camera.position.set(0, 2.6, 10.5);
    camera.lookAt(0, 0, 0);

    // 1. Volumetric GLSL Aurora Backdrop Plane (clip-space fullscreen quad)
    const auroraGeo = new THREE.PlaneGeometry(2, 2);
    const auroraMat = new THREE.ShaderMaterial({
      vertexShader: AURORA_VERTEX_SHADER,
      fragmentShader: AURORA_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
      },
    });
    const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
    auroraMesh.frustumCulled = false;
    auroraMesh.renderOrder = -1;
    scene.add(auroraMesh);

    // 2. GPU Particle Morphing Sculpture
    const particleGeo = buildSculptureGeometry();
    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uPixelRatio: { value: dpr },
      },
    });
    const sculpture = new THREE.Points(particleGeo, particleMat);
    scene.add(sculpture);

    // Pre-allocated reusable vectors (zero per-frame heap allocations)
    const camPos = new THREE.Vector3(0, 2.6, 10.5);
    const camTarget = new THREE.Vector3(0, 0, 0);
    const desiredCamPos = new THREE.Vector3();
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };

    const abortController = new AbortController();
    const { signal } = abortController;

    let cachedMaxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let smoothProgress = 0;
    let isHidden = document.visibilityState === 'hidden';
    let rafId = 0;
    const startTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pointer.y = clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true, signal });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, innerWidth < 1024 ? .75 : 1.15);
      cachedMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      particleMat.uniforms.uPixelRatio.value = nextDpr;
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const disposeAll = () => {
      auroraGeo.dispose();
      auroraMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };

    const renderFrame = (t: number) => {
      const ext = scrollStateRef.current;
      const rawProgress = ext
        ? clamp(ext.progress, 0, 1)
        : clamp(window.scrollY / cachedMaxScroll, 0, 1);

      // Heavily damped scroll progress (lerp ~0.045) for silky, non-frantic morphing
      smoothProgress += (rawProgress - smoothProgress) * (reducedMotion ? 1 : 0.045);

      auroraMat.uniforms.uTime.value = t;
      auroraMat.uniforms.uProgress.value = smoothProgress;
      particleMat.uniforms.uTime.value = t;
      particleMat.uniforms.uProgress.value = smoothProgress;

      // Ultra-gentle idle drift (<= 0.045 rad/s), NO fast spinning on scroll
      sculpture.rotation.y = t * 0.045;
      sculpture.rotation.x = Math.sin(t * 0.08) * 0.06;

      // Calm camera framing + subtle damped mouse parallax
      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.04;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.04;

      const camY = 2.6 - smoothProgress * 1.4;
      const camZ = 10.6 - Math.sin(smoothProgress * Math.PI) * 1.3;
      desiredCamPos.set(
        smoothPointer.x * 0.85,
        camY - smoothPointer.y * 0.45,
        camZ
      );
      camPos.lerp(desiredCamPos, reducedMotion ? 1 : 0.06);
      camera.position.copy(camPos);
      camera.lookAt(camTarget);

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderFrame(0);
      const onScrollStatic = () => renderFrame(0);
      window.addEventListener('scroll', onScrollStatic, { passive: true, signal });
      return () => {
        abortController.abort();
        resizeObserver.disconnect();
        disposeAll();
      };
    }

    let lastPaint = -100;
    const animate = (now: number) => {
      if (isHidden) {
        rafId = 0;
        return;
      }
      if (now - lastPaint >= (innerWidth < 1024 ? 48 : 32)) {
        lastPaint = now;
        renderFrame((now - startTime) * 0.001);
      }
      rafId = window.requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      isHidden = document.visibilityState === 'hidden';
      if (isHidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange, { signal });

    if (!isHidden) {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      abortController.abort();
      resizeObserver.disconnect();
      disposeAll();
    };
  }, [webglFailed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="story-3d-canvas"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
    >
      {webglFailed ? (
        <div className="h-full w-full bg-[radial-gradient(circle_at_55%_40%,rgba(16,185,129,0.14),rgba(56,189,248,0.08)_45%,rgba(2,6,23,1)_85%)]" />
      ) : null}
    </div>
  );
};

export default StoryCanvas;
