'use client';

import { ReactNode, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from './Stage';

interface ActorProps {
  children: ReactNode;
  position: [number, number, number];
  /** Resting turn around y, in radians. */
  turn?: number;
  scale?: number;
  selected?: boolean;
  /** Seconds before the drop-in starts. */
  delay?: number;
  /** Keep turning even when not selected. */
  spin?: boolean;
  onSelect?: () => void;
  onHover?: (over: boolean) => void;
}

const settle = (t: number) => {
  // Drop with one soft bounce.
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3) * Math.cos(x * 7);
};

/** An object on the cloth: drops in, lifts on hover, turns when picked. */
export default function Actor({
  children, position, turn = 0, scale = 1, selected, delay = 0, spin, onSelect, onHover,
}: ActorProps) {
  const group = useRef<THREE.Group>(null);
  const state = useRef({ t: 0, lift: 0, angle: 0, hover: false });
  const reduced = useReducedMotion();

  useFrame((_, rawDt) => {
    const g = group.current;
    if (!g) return;
    const s = state.current;
    const dt = Math.min(rawDt, 0.05);
    s.t += dt;
    const enter = reduced ? 1 : settle((s.t - delay) / 0.9);
    const lifted = selected || s.hover;
    s.lift = reduced ? 0 : THREE.MathUtils.damp(s.lift, lifted ? 0.28 : 0, 9, dt);
    if (!reduced && (selected || spin)) {
      s.angle += dt * 0.7;
    } else {
      // Unwind to the nearest full turn.
      const home = Math.round(s.angle / (Math.PI * 2)) * Math.PI * 2;
      s.angle = THREE.MathUtils.damp(s.angle, home + (s.hover ? 0.35 : 0), 5, dt);
    }
    g.position.set(position[0], position[1] + s.lift + (1 - enter) * 3.2, position[2]);
    g.rotation.y = turn + s.angle;
    g.scale.setScalar(scale * THREE.MathUtils.clamp(0.6 + enter * 0.4, 0.001, 1.1));
    g.visible = reduced || s.t > delay;
  });

  const hover = (over: boolean) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    state.current.hover = over;
    if (onSelect) document.body.style.cursor = over ? 'pointer' : '';
    onHover?.(over);
  };

  return (
    <group
      ref={group}
      onClick={onSelect && ((e) => { e.stopPropagation(); onSelect(); })}
      onPointerOver={hover(true)}
      onPointerOut={hover(false)}
    >
      {children}
    </group>
  );
}
