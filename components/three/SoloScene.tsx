'use client';

import { ReactNode, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Stage, { useReducedMotion } from './Stage';
import Actor from './Actor';
import Glyph from './Glyph';
import { CountingBeads, Model, ModelId } from './models';
import { C } from './palette';

export type Subject =
  | { kind: 'model'; id: ModelId }
  | { kind: 'text'; text: string; color?: string; side?: string }
  | { kind: 'count'; count: number };

/** Fit wide words into the same frame as single letters. */
function Word({ text, color, side }: { text: string; color: string; side: string }) {
  const size = text.length <= 1 ? 2.1 : text.length === 2 ? 1.75 : text.length === 3 ? 1.25 : 0.95;
  return <Glyph text={text} color={color} side={side} size={size} depth={0.3} />;
}

/** Drag to turn; coasts to a stop and sways back to face you. */
function Turntable({ children, busy }: { children: ReactNode; busy?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef({ angle: -0.35, velocity: 0, dragging: false, lastX: 0, t: 0 });
  const reduced = useReducedMotion();
  const invalidate = useThree((s) => s.invalidate);

  useFrame((_, rawDt) => {
    const s = spin.current;
    const dt = Math.min(rawDt, 0.05);
    s.t += dt;
    if (!s.dragging) {
      s.angle += s.velocity * dt;
      s.velocity *= Math.exp(-3 * dt);
      if (!reduced) {
        if (busy) s.angle += dt * 4;
        else if (Math.abs(s.velocity) < 0.4) {
          const turns = Math.round(s.angle / (Math.PI * 2)) * Math.PI * 2;
          s.angle = THREE.MathUtils.damp(s.angle, turns + Math.sin(s.t * 0.6) * 0.45, 1.6, dt);
        }
      }
    }
    if (group.current) group.current.rotation.y = s.angle;
  });

  return (
    <group
      ref={group}
      onPointerDown={(e) => {
        e.stopPropagation();
        (e.target as Element).setPointerCapture(e.pointerId);
        Object.assign(spin.current, { dragging: true, lastX: e.clientX, velocity: 0 });
      }}
      onPointerMove={(e) => {
        const s = spin.current;
        if (!s.dragging) return;
        const dx = (e.clientX - s.lastX) * 0.012;
        s.angle += dx;
        s.velocity = dx * 60;
        s.lastX = e.clientX;
        invalidate();
      }}
      onPointerUp={() => { spin.current.dragging = false; }}
      onPointerCancel={() => { spin.current.dragging = false; }}
    >
      {children}
    </group>
  );
}

interface Props {
  subject: Subject;
  /** Spin fast, e.g. while Pheebemi is thinking. */
  busy?: boolean;
  /** Tight framing and no shadows, for avatar-sized canvases. */
  close?: boolean;
}

/** One object on an invisible floor; the band colour shows through from CSS. */
export default function SoloScene({ subject, busy, close }: Props) {
  const key = subject.kind === 'model' ? subject.id : subject.kind === 'text' ? subject.text : `n${subject.count}`;
  return (
    <Stage
      camera={{ position: [0, close ? 1.4 : 2.5, 9], fov: close ? 19 : 24, target: [0, 0.98, 0] }}
      shadowSpan={3.6}
      shadows={!close}
    >
      <Turntable busy={busy}>
        <Actor key={key} position={[0, 0, 0]}>
          {subject.kind === 'model' && <Model id={subject.id} />}
          {subject.kind === 'text' && (
            <Word text={subject.text} color={subject.color ?? C.white} side={subject.side ?? C.gold} />
          )}
          {subject.kind === 'count' && <CountingBeads count={subject.count} />}
        </Actor>
      </Turntable>
      {!close && (
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[14, 14]} />
          <shadowMaterial color={C.ink} opacity={0.34} />
        </mesh>
      )}
    </Stage>
  );
}
