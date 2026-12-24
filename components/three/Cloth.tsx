'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { C } from './palette';

export interface Band {
  color: string;
  /** Width in world units. */
  width: number;
  /** Thin lines woven just inside both edges of the band. */
  trim?: string;
}

const PIN = 0.075; // white pinstripe between bands

// Deterministic noise, so the cloth looks the same on every render.
const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

function bandTexture(bands: Band[], anisotropy: number) {
  const total = bands.reduce((w, b) => w + b.width + PIN, -PIN);
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const px = canvas.width / total;

  ctx.fillStyle = C.white;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let x = 0;
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(x * px, 0, b.width * px, canvas.height);
    if (b.trim) {
      ctx.fillStyle = b.trim;
      for (const inset of [0.16, 0.25]) {
        ctx.fillRect((x + inset) * px, 0, 0.035 * px, canvas.height);
        ctx.fillRect((x + b.width - inset - 0.035) * px, 0, 0.035 * px, canvas.height);
      }
    }
    x += b.width + PIN;
  }
  // Slight dye variation from thread to thread, in both directions.
  for (let i = 0; i < canvas.width; i += 3) {
    ctx.fillStyle = `rgba(${noise(i) > 0.5 ? '255,255,255' : '10,10,50'},${noise(i + 0.5) * 0.05})`;
    ctx.fillRect(i, 0, 3, canvas.height);
  }
  for (let j = 0; j < canvas.height; j += 2) {
    ctx.fillStyle = `rgba(${noise(j + 9) > 0.5 ? '255,255,255' : '10,10,50'},${noise(j + 9.5) * 0.06})`;
    ctx.fillRect(0, j, canvas.width, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 4);
  tex.anisotropy = anisotropy;
  return { tex, total };
}

/** Height map of a plain weave: over one thread, under the next. */
function weaveTexture(repeatX: number, repeatY: number, anisotropy: number) {
  const n = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x / n) * 2;
      const v = (y / n) * 2;
      const over = (Math.floor(u) + Math.floor(v)) % 2 === 0;
      const across = Math.sin((over ? v : u) * Math.PI) ** 2;
      const along = Math.sin((over ? u : v) * Math.PI) ** 2;
      const h = 255 * (0.25 + 0.75 * across ** 0.6 * (0.55 + 0.45 * along));
      img.data.set([h, h, h, 255], (y * n + x) * 4);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  return tex;
}

interface ClothProps {
  bands: Band[];
  /** World x of the cloth's left edge. */
  left: number;
  height?: number;
  back?: number;
  front?: number;
}

/** A length of cloth hung on a wall and swept forward over the floor, so the
 *  bands run down behind the objects and out towards the viewer. */
export default function Cloth({ bands, left, height = 11, back = -3.4, front = 10 }: ClothProps) {
  const gl = useThree((s) => s.gl);

  const mesh = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);

  const { geometry, material } = useMemo(() => {
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
    const { tex, total } = bandTexture(bands, aniso);

    // Profile: down the wall, round the sweep, along the floor.
    const r = 1.6;
    const profile = new THREE.CurvePath<THREE.Vector2>();
    profile.add(new THREE.LineCurve(new THREE.Vector2(back, height), new THREE.Vector2(back, r)));
    profile.add(
      new THREE.QuadraticBezierCurve(
        new THREE.Vector2(back, r),
        new THREE.Vector2(back, 0),
        new THREE.Vector2(back + r, 0),
      ),
    );
    profile.add(new THREE.LineCurve(new THREE.Vector2(back + r, 0), new THREE.Vector2(front, 0)));
    const length = profile.getLength();

    const nx = 180;
    const ns = 130;
    const pos: number[] = [];
    const uv: number[] = [];
    const wall: number[] = [];
    const index: number[] = [];
    for (let j = 0; j <= ns; j++) {
      const p = profile.getPoint(j / ns)!;
      const w = THREE.MathUtils.smoothstep(p.y, 0.15, 3.2);
      for (let i = 0; i <= nx; i++) {
        const x = left + (i / nx) * total;
        // Hanging folds: deep near the top, ironed flat on the floor.
        const fold =
          Math.sin(x * 1.55 + 0.6) * 0.2 + Math.sin(x * 3.4 + p.y * 0.25) * 0.07 + Math.sin(x * 0.7) * 0.15;
        pos.push(x, p.y, p.x + fold * w);
        uv.push(i / nx, 1 - j / ns);
        wall.push(w);
      }
    }
    for (let j = 0; j < ns; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        const b = a + nx + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('aWall', new THREE.Float32BufferAttribute(wall, 1));
    geo.setIndex(index);
    geo.computeVertexNormals();

    const clock = { value: 0 };
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: weaveTexture(total * 13, length * 13, aniso),
      bumpScale: 1.1,
      roughness: 0.92,
      envMapIntensity: 0.32,
    });
    // A slow draught through the hanging part of the cloth.
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = clock;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aWall;\nuniform float uTime;')
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
          float pa = position.x * 1.3 + uTime * 0.55;
          float pb = position.x * 2.6 - uTime * 0.4 + position.y * 0.5;
          objectNormal = normalize(objectNormal - vec3(aWall * (cos(pa) * 0.13 + cos(pb) * 0.1), 0.0, 0.0));`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          transformed.z += aWall * (sin(pa) * 0.1 + sin(pb) * 0.04);`,
        );
    };
    mat.userData.clock = clock;
    return { geometry: geo, material: mat };
  }, [gl, bands, left, height, back, front]);

  useFrame((_, dt) => {
    if (mesh.current) mesh.current.material.userData.clock.value += Math.min(dt, 0.05);
  });

  return <mesh ref={mesh} geometry={geometry} material={material} receiveShadow />;
}
