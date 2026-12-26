'use client';

import { ReactNode, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const REDUCED = '(prefers-reduced-motion: reduce)';

export function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(REDUCED);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

/** A small photo studio (softboxes in a pale room) baked into reflections, so
 *  no HDR file has to be downloaded. */
function StudioLight() {
  const gl = useThree((s) => s.gl);

  const target = useMemo(() => {
    const room = new THREE.Scene();
    const panel = (color: string, power: number, w: number, h: number, pos: [number, number, number]) => {
      const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      mat.color.set(color).multiplyScalar(power);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(...pos);
      mesh.lookAt(0, 0, 0);
      room.add(mesh);
    };
    room.background = new THREE.Color('#c3c6d2');
    panel('#ffffff', 5, 8, 5, [0, 9, 2]);
    panel('#fff3da', 4, 4, 7, [8, 4, 5]);
    panel('#f2f4ff', 3, 4, 7, [-8, 3, 4]);
    panel('#30386b', 1, 20, 20, [0, -8, 0]);

    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(room, 0.03);
    pmrem.dispose();
    room.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    return rt;
  }, [gl]);

  useEffect(() => () => target.dispose(), [target]);
  return <primitive object={target.texture} attach="environment" dispose={null} />;
}

export interface StageProps {
  children: ReactNode;
  camera: { position: [number, number, number]; fov: number; target?: [number, number, number] };
  /** Half-size of the shadow area around the origin, in world units. */
  shadowSpan?: number;
  onMiss?: () => void;
  /** Turn off for tiny canvases, where shadows cost more than they show. */
  shadows?: boolean;
}

/** Shared canvas: lighting, shadows, and rendering only while on screen. */
export default function Stage({ children, camera, shadowSpan = 5, onMiss, shadows = true }: StageProps) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const target = camera.target ?? [0, 0, 0];

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '80px',
    });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="h-full w-full" aria-hidden="true">
      <Canvas
        shadows={shadows && 'percentage'}
        dpr={[1, 1.75]}
        frameloop={!visible ? 'never' : reduced ? 'demand' : 'always'}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
        camera={{ position: camera.position, fov: camera.fov, near: 0.5, far: 60 }}
        onCreated={({ camera: cam }) => cam.lookAt(...target)}
        onPointerMissed={onMiss}
      >
        <StudioLight />
        <hemisphereLight args={['#ffffff', '#8d93b5', 0.45]} />
        <directionalLight
          position={[-4.5, 9, 6.5]}
          intensity={1.75}
          color="#fff6e6"
          castShadow={shadows}
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
          shadow-radius={5}
        >
          <orthographicCamera
            attach="shadow-camera"
            args={[-shadowSpan, shadowSpan, shadowSpan, -shadowSpan, 1, 30]}
          />
        </directionalLight>
        {children}
      </Canvas>
    </div>
  );
}
