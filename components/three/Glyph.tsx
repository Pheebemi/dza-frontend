'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import data from './glyphs.json';

const GLYPHS = data.glyphs as Record<string, { w: number; d: string }>;
const UNIT = 1 / data.unitsPerEm;

export const hasGlyph = (text: string) => [...text].every((c) => c in GLYPHS || c === ' ');

/** Parse the M/L/H/V/Q/C/Z outline written by scripts/build_glyphs.py. */
function toShapes(d: string): THREE.Shape[] {
  const path = new THREE.ShapePath();
  let x = 0;
  let y = 0;
  for (const [, cmd, args] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (args.match(/-?[\d.]+/g) ?? []).map((v) => Number(v) * UNIT);
    if (cmd === 'M') path.moveTo((x = n[0]), (y = n[1]));
    else if (cmd === 'L') for (let i = 0; i < n.length; i += 2) path.lineTo((x = n[i]), (y = n[i + 1]));
    else if (cmd === 'H') path.lineTo((x = n[0]), y);
    else if (cmd === 'V') path.lineTo(x, (y = n[0]));
    else if (cmd === 'Q')
      for (let i = 0; i < n.length; i += 4)
        path.quadraticCurveTo(n[i], n[i + 1], (x = n[i + 2]), (y = n[i + 3]));
    else if (cmd === 'C')
      for (let i = 0; i < n.length; i += 6)
        path.bezierCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3], (x = n[i + 4]), (y = n[i + 5]));
  }
  return path.toShapes();
}

interface GlyphProps {
  text: string;
  color: string;
  /** Colour of the extruded sides; defaults to the face colour. */
  side?: string;
  /** Cap height in world units. */
  size?: number;
  depth?: number;
}

/** Solid, bevelled letters, centred on x/z and standing on y = 0. */
export default function Glyph({ text, color, side, size = 1, depth = 0.26 }: GlyphProps) {
  const { geometry, offset } = useMemo(() => {
    const shapes: THREE.Shape[] = [];
    let pen = 0;
    for (const c of text) {
      const g = GLYPHS[c];
      if (!g) {
        pen += 0.3;
        continue;
      }
      for (const s of toShapes(g.d)) {
        const move = (p: THREE.Vector2) => new THREE.Vector2(p.x + pen, p.y);
        const pts = s.extractPoints(14);
        const shape = new THREE.Shape(pts.shape.map(move));
        shape.holes.push(...pts.holes.map((h) => new THREE.Path(h.map(move))));
        shapes.push(shape);
      }
      pen += g.w * UNIT;
    }
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.022,
      bevelSegments: 5,
    });
    geo.computeBoundingBox();
    const b = geo.boundingBox!;
    return {
      geometry: geo,
      offset: [-(b.min.x + b.max.x) / 2, -b.min.y, -depth / 2] as [number, number, number],
    };
  }, [text, depth]);

  const scale = size / 0.7;
  return (
    <group scale={scale}>
      <mesh geometry={geometry} position={offset} castShadow receiveShadow>
        <meshPhysicalMaterial attach="material-0" color={color} roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} />
        <meshPhysicalMaterial attach="material-1" color={side ?? color} roughness={0.42} clearcoat={0.4} clearcoatRoughness={0.35} />
      </mesh>
    </group>
  );
}
