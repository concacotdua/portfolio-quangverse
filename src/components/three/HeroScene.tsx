import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface HeroSceneProps {
  className?: string;
  accentColor?: string;
  secondaryColor?: string;
  interactive?: boolean;
}

function getElevation(x: number, z: number, time: number): number {
  const ridge1 = Math.sin(x * 0.32 + time * 0.28) * Math.cos(z * 0.38 - time * 0.18) * 1.15;
  const ridge2 = Math.sin(x * 0.65 - z * 0.45 + time * 0.22) * 0.45;
  const peak = Math.exp(-((x - 1.5) * (x - 1.5) + (z + 0.5) * (z + 0.5)) * 0.08) * 1.6;
  const valley = -Math.exp(-((x + 3.2) * (x + 3.2) + (z - 1.8) * (z - 1.8)) * 0.1) * 0.9;
  const micro = Math.cos(x * 1.2 + z * 1.1) * 0.14;
  return ridge1 + ridge2 + peak + valley + micro;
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

const NODE_COORDS: Array<[number, number]> = [
  [-5.2, -2.4],
  [-3.4, 0.8],
  [-1.6, -1.5],
  [0.2, 1.4],
  [1.5, -0.5],
  [3.1, 0.9],
  [4.8, -1.8],
  [-0.4, -3.2],
  [2.4, -2.9],
  [5.4, 1.6],
  [-4.6, 2.5],
  [1.1, 3.0],
];

const ARC_PAIRS: Array<[number, number]> = [
  [0, 2],
  [2, 4],
  [4, 5],
  [5, 6],
  [1, 3],
  [3, 4],
  [4, 8],
  [2, 7],
  [5, 9],
  [1, 10],
  [3, 11],
];

function FallbackTopoSVG({
  accentColor,
  secondaryColor,
}: {
  accentColor: string;
  secondaryColor: string;
}) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-slate-950"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-55"
      >
        <defs>
          <radialGradient id="topoGlow" cx="55%" cy="45%" r="55%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
            <stop offset="55%" stopColor={secondaryColor} stopOpacity="0.1" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="700" fill="url(#topoGlow)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path
            key={i}
            d={`M -40 ${160 + i * 62} Q 280 ${90 + i * 48}, 580 ${185 + i * 52} T 1240 ${145 + i * 56}`}
            fill="none"
            stroke={i % 2 === 0 ? accentColor : secondaryColor}
            strokeOpacity={0.28 - i * 0.025}
            strokeWidth={i === 2 || i === 4 ? 1.5 : 1}
          />
        ))}
        {[
          [260, 290],
          [510, 240],
          [730, 310],
          [940, 250],
          [620, 420],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="14" fill={accentColor} fillOpacity="0.14" />
            <circle cx={cx} cy={cy} r="4" fill={idx % 2 === 0 ? accentColor : secondaryColor} />
          </g>
        ))}
      </svg>
    </div>
  );
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  className = '',
  accentColor = '#38bdf8',
  secondaryColor = '#10b981',
  interactive = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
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
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.055);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 6.2, 11.2);
    camera.lookAt(0, -0.4, 0);

    const primaryCol = new THREE.Color(accentColor);
    const secondCol = new THREE.Color(secondaryColor);
    const valleyCol = new THREE.Color('#0f172a');

    // Procedural Topographic GIS Terrain
    const segX = 64;
    const segZ = 42;
    const terrainGeo = new THREE.PlaneGeometry(22, 14, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colorArray = new Float32Array(posAttr.count * 3);
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

    const wireMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const terrainWire = new THREE.Mesh(terrainGeo, wireMat);
    scene.add(terrainWire);

    const surfaceMat = new THREE.MeshBasicMaterial({
      color: 0x061024,
      transparent: true,
      opacity: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const terrainSurface = new THREE.Mesh(terrainGeo, surfaceMat);
    scene.add(terrainSurface);

    // Spatial GIS Nodes + Vertical Stems + Pulsing Halo Rings
    const nodeGroup = new THREE.Group();
    scene.add(nodeGroup);

    const coreGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const haloGeo = new THREE.RingGeometry(0.18, 0.25, 24);
    haloGeo.rotateX(-Math.PI / 2);

    const nodeEntries = NODE_COORDS.map(([x, z], idx) => {
      const isPrimary = idx % 2 === 0;
      const color = isPrimary ? primaryCol : secondCol;
      const coreMat = new THREE.MeshBasicMaterial({ color });
      const core = new THREE.Mesh(coreGeo, coreMat);

      const haloMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);

      const stemGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0.85, 0),
      ]);
      const stemMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.4,
      });
      const stem = new THREE.Line(stemGeo, stemMat);

      nodeGroup.add(core, halo, stem);
      return { x, z, core, halo, stem, phase: idx * 0.7 };
    });

    // Geodesic Network Arcs between GIS Nodes
    const arcGroup = new THREE.Group();
    scene.add(arcGroup);
    const arcGeos: THREE.BufferGeometry[] = [];
    const arcMats: THREE.LineBasicMaterial[] = [];

    const arcEntries = ARC_PAIRS.map(([aIdx, bIdx], idx) => {
      const a = NODE_COORDS[aIdx];
      const b = NODE_COORDS[bIdx];
      const pointsCount = 24;
      const positions = new Float32Array(pointsCount * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? primaryCol : secondCol,
        transparent: true,
        opacity: 0.34,
      });
      const line = new THREE.Line(geo, mat);
      arcGroup.add(line);
      arcGeos.push(geo);
      arcMats.push(mat);
      return { a, b, geo, pointsCount };
    });

    // Ambient Spatial Data Particles
    const particleCount = 120;
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 20;
      particlePos[i * 3 + 1] = Math.random() * 4.5 + 0.4;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: primaryCol,
      size: 0.06,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Mouse Parallax State
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));
    };

    if (interactive) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const tmpColor = new THREE.Color();
    const startTime = performance.now();
    let rafId = 0;

    const updateScene = (t: number) => {
      // Update terrain vertices & elevation-mapped colors
      const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
      const col = terrainGeo.attributes.color as THREE.BufferAttribute;

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const vy = getElevation(vx, vz, t);
        pos.setY(i, vy);

        const norm = Math.max(0, Math.min(1, (vy + 1.4) / 3.4));
        if (norm < 0.5) {
          tmpColor.lerpColors(valleyCol, primaryCol, norm * 2);
        } else {
          tmpColor.lerpColors(primaryCol, secondCol, (norm - 0.5) * 2);
        }
        col.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;

      // Update spatial nodes
      for (const n of nodeEntries) {
        const y = getElevation(n.x, n.z, t);
        const hoverY = y + 0.82;
        n.core.position.set(n.x, hoverY, n.z);
        n.halo.position.set(n.x, y + 0.08, n.z);
        n.stem.position.set(n.x, y, n.z);

        const pulse = 1 + Math.sin(t * 2.2 + n.phase) * 0.32;
        n.halo.scale.set(pulse, pulse, 1);
      }

      // Update geodesic arcs
      for (const arc of arcEntries) {
        const ay = getElevation(arc.a[0], arc.a[1], t) + 0.82;
        const by = getElevation(arc.b[0], arc.b[1], t) + 0.82;
        const mx = (arc.a[0] + arc.b[0]) * 0.5;
        const mz = (arc.a[1] + arc.b[1]) * 0.5;
        const my = Math.max(ay, by) + 1.15;

        const attr = arc.geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < arc.pointsCount; i++) {
          const u = i / (arc.pointsCount - 1);
          const inv = 1 - u;
          const px = inv * inv * arc.a[0] + 2 * inv * u * mx + u * u * arc.b[0];
          const py = inv * inv * ay + 2 * inv * u * my + u * u * by;
          const pz = inv * inv * arc.a[1] + 2 * inv * u * mz + u * u * arc.b[1];
          attr.setXYZ(i, px, py, pz);
        }
        attr.needsUpdate = true;
      }

      // Subtle particle drift
      particles.rotation.y = t * 0.03;

      // Damped mouse parallax
      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.05;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.05;
      camera.position.x = smoothPointer.x * 1.4;
      camera.position.y = 6.2 - smoothPointer.y * 0.75;
      camera.lookAt(smoothPointer.x * 0.35, -0.35, 0);

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      updateScene(0);
    } else {
      const animate = (now: number) => {
        const elapsed = (now - startTime) * 0.001;
        updateScene(elapsed);
        rafId = window.requestAnimationFrame(animate);
      };
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (interactive) {
        window.removeEventListener('pointermove', handlePointerMove);
      }

      terrainGeo.dispose();
      wireMat.dispose();
      surfaceMat.dispose();
      coreGeo.dispose();
      haloGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      arcGeos.forEach((g) => g.dispose());
      arcMats.forEach((m) => m.dispose());
      nodeEntries.forEach((n) => {
        (n.core.material as THREE.Material).dispose();
        (n.halo.material as THREE.Material).dispose();
        n.stem.geometry.dispose();
        (n.stem.material as THREE.Material).dispose();
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accentColor, secondaryColor, interactive, webglFailed]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
      data-testid="hero-3d-scene"
    >
      {webglFailed ? (
        <FallbackTopoSVG
          accentColor={accentColor}
          secondaryColor={secondaryColor}
        />
      ) : null}
    </div>
  );
};

export default HeroScene;
