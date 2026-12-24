'use client';

// Everyday things from the Jenjo word list, modelled in code (no downloads).
// Every model stands on y = 0, is centred on x/z and is roughly 1.5–2 units tall.

import { useMemo } from 'react';
import * as THREE from 'three';
import { C } from './palette';
import Glyph from './Glyph';

type V2 = [number, number];
type V3 = [number, number, number];
type Stripe = [from: number, to: number, color: string];

/* ---------- helpers ---------- */

/** Paint stripes along a surface's length (v = 0 at the start of the profile). */
function useStripes(base: string, stripes: Stripe[]) {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 4, 1024);
    for (const [from, to, color] of stripes) {
      ctx.fillStyle = color;
      ctx.fillRect(0, (1 - to) * 1024, 4, (to - from) * 1024);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
    // Stripe tables are module constants, so identity is stable.
  }, [base, stripes]);
}

function useLathe(profile: V2[], segments = 72) {
  return useMemo(() => {
    const curve = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y)));
    const pts = curve.getSpacedPoints(110).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
    return new THREE.LatheGeometry(pts, segments);
  }, [profile, segments]);
}

function Glaze({ color, map, rough = 0.42 }: { color?: string; map?: THREE.Texture; rough?: number }) {
  return (
    <meshPhysicalMaterial
      color={map ? '#ffffff' : color}
      map={map ?? null}
      roughness={rough}
      clearcoat={0.35}
      clearcoatRoughness={0.4}
      side={THREE.DoubleSide}
    />
  );
}

function Ball({ r, at, color, scale }: { r: number; at: V3; color: string; scale?: V3 }) {
  return (
    <mesh position={at} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[r, 32, 24]} />
      <Glaze color={color} />
    </mesh>
  );
}

/* ---------- dəŋ · drum ---------- */

const DRUM_BODY: V2[] = [[0.6, 0.06], [0.68, 0.3], [0.76, 0.75], [0.79, 1.15], [0.76, 1.5], [0.72, 1.72]];
const DRUM_STRIPES: Stripe[] = [
  [0.06, 0.1, C.white], [0.1, 0.24, C.gold], [0.24, 0.28, C.white],
];
export function Drum() {
  const body = useLathe(DRUM_BODY);
  const map = useStripes(C.cobalt, DRUM_STRIPES);
  const lacing = useMemo(() => {
    const n = 11;
    const pts = Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2;
      const top = i % 2 === 0;
      const r = top ? 0.82 : 0.77;
      return new THREE.Vector3(Math.cos(a) * r, top ? 1.62 : 0.62, Math.sin(a) * r);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.12), 420, 0.022, 8, true);
  }, []);
  return (
    <group>
      <mesh geometry={body} castShadow receiveShadow><Glaze map={map} /></mesh>
      <mesh geometry={lacing} castShadow><Glaze color={C.white} rough={0.8} /></mesh>
      <mesh position={[0, 1.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.76, 0.76, 0.05, 72]} />
        <Glaze color={C.cream} rough={0.7} />
      </mesh>
      <mesh position={[0, 1.64, 0]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.775, 0.055, 14, 72]} />
        <Glaze color={C.red} />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.755, 0.035, 12, 72]} />
        <Glaze color={C.red} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.6, 0.06, 14, 72]} />
        <Glaze color={C.red} />
      </mesh>
    </group>
  );
}

/* ---------- ʃə́ · pot ---------- */

const POT: V2[] = [
  [0, 0], [0.38, 0.02], [0.82, 0.32], [0.98, 0.74], [0.84, 1.14], [0.52, 1.38],
  [0.46, 1.5], [0.64, 1.68], [0.6, 1.71], [0.4, 1.5], [0.44, 1.34], [0.6, 1.1],
];
const POT_STRIPES: Stripe[] = [
  [0.33, 0.345, C.white], [0.355, 0.42, C.cobalt], [0.43, 0.445, C.white],
  [0.52, 0.53, C.white], [0.545, 0.555, C.white],
];
export function Pot() {
  const body = useLathe(POT);
  const map = useStripes(C.red, POT_STRIPES);
  return (
    <mesh geometry={body} castShadow receiveShadow><Glaze map={map} rough={0.5} /></mesh>
  );
}

/* ---------- ìlə̀ŋ · calabash ---------- */

const GOURD: V2[] = [
  [0, 0], [0.4, 0.02], [0.8, 0.28], [0.88, 0.62], [0.68, 0.98], [0.36, 1.2],
  [0.35, 1.36], [0.44, 1.54], [0.36, 1.74], [0.15, 1.9], [0.085, 2.05], [0.075, 2.25], [0, 2.28],
];
const GOURD_STRIPES: Stripe[] = [
  [0.27, 0.283, C.red], [0.295, 0.35, C.white], [0.362, 0.375, C.red],
  [0.92, 1, C.leaf],
];
export function Calabash() {
  const base = useLathe(GOURD);
  const map = useStripes(C.gold, GOURD_STRIPES);
  // Lean the neck: gourds never grow straight.
  const body = useMemo(() => {
    const geo = base.clone();
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = Math.max(0, p.getY(i) - 1);
      p.setX(i, p.getX(i) + t * t * 0.22);
    }
    return geo;
  }, [base]);
  return (
    <mesh geometry={body} castShadow receiveShadow><Glaze map={map} rough={0.35} /></mesh>
  );
}

/* ---------- kwə́ŋ · tortoise ---------- */

export function Tortoise() {
  const plates = useMemo(() => {
    const out: { pos: V3; quat: THREE.Quaternion; r: number; gold: boolean }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const ring = (count: number, phi: number, r: number, turn = 0) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + turn;
        const x = Math.sin(phi) * Math.cos(a);
        const y = Math.cos(phi);
        const z = Math.sin(phi) * Math.sin(a);
        const normal = new THREE.Vector3(x / 1.12, y / 0.82, z / 0.95).normalize();
        out.push({
          pos: [x * 1.12, y * 0.82, z * 0.95],
          quat: new THREE.Quaternion().setFromUnitVectors(up, normal),
          r,
          gold: (i + (phi > 1 ? 1 : 0)) % 2 === 0,
        });
      }
    };
    ring(1, 0, 0.36);
    ring(6, 0.72, 0.33);
    ring(12, 1.26, 0.24, 0.26);
    return out;
  }, []);
  return (
    <group position={[0, 0.02, 0]} scale={0.92}>
      <group position={[0, 0.34, 0]}>
        <mesh scale={[1.12, 0.82, 0.95]} castShadow receiveShadow>
          <sphereGeometry args={[1, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Glaze color={C.leaf} />
        </mesh>
        <mesh scale={[1.15, 1, 0.98]} rotation-x={Math.PI / 2} castShadow receiveShadow>
          <torusGeometry args={[1, 0.085, 16, 64]} />
          <Glaze color={C.cream} />
        </mesh>
        {plates.map((p, i) => (
          <mesh key={i} position={p.pos} quaternion={p.quat} castShadow receiveShadow>
            <cylinderGeometry args={[p.r * 0.72, p.r, 0.11, 6]} />
            <Glaze color={p.gold ? C.gold : C.cobalt} />
          </mesh>
        ))}
      </group>
      {([[0.72, 0.55], [0.72, -0.55], [-0.72, 0.55], [-0.72, -0.55]] as V2[]).map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.2, z]} rotation-z={x > 0 ? 0.25 : -0.25} castShadow>
          <capsuleGeometry args={[0.18, 0.12, 8, 20]} />
          <Glaze color={C.cream} />
        </mesh>
      ))}
      <mesh position={[1.24, 0.5, 0]} rotation-z={-0.95} castShadow>
        <capsuleGeometry args={[0.16, 0.36, 8, 20]} />
        <Glaze color={C.cream} />
      </mesh>
      <Ball r={0.27} at={[1.5, 0.72, 0]} color={C.cream} scale={[1.12, 0.92, 0.95]} />
      <Ball r={0.045} at={[1.66, 0.82, 0.17]} color={C.ink} />
      <Ball r={0.045} at={[1.66, 0.82, -0.17]} color={C.ink} />
      <mesh position={[-1.24, 0.3, 0]} rotation-z={1.8} castShadow>
        <coneGeometry args={[0.1, 0.34, 20]} />
        <Glaze color={C.cream} />
      </mesh>
    </group>
  );
}

/* ---------- fə · boat ---------- */

const BOAT_STRIPES: Stripe[] = [
  [0, 0.07, C.white], [0.1, 0.17, C.gold], [0.83, 0.9, C.gold], [0.93, 1, C.white],
];
export function Boat() {
  const map = useStripes(C.cobalt, BOAT_STRIPES);
  const { hull, rims } = useMemo(() => {
    const nu = 72;
    const nv = 28;
    const len = 2.7;
    const at = (u: number, v: number, inset: number): V3 => {
      const e = Math.abs(2 * u - 1);
      const beam = Math.max(0, (0.5 - inset) * (1 - e ** 2.6) ** 0.8);
      const top = 0.5 + 0.42 * e ** 3;
      const bottom = inset + 0.5 * e ** 4;
      const s = Math.abs(v);
      return [
        (u - 0.5) * (len - inset * 2),
        bottom + (top - bottom) * s ** 2.4,
        Math.sign(v) * beam * Math.min(1, s * 1.35) ** 0.75,
      ];
    };
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    [0, 0.07].forEach((inset, shell) => {
      const start = pos.length / 3;
      for (let i = 0; i <= nu; i++)
        for (let j = 0; j <= nv; j++) {
          pos.push(...at(i / nu, (j / nv) * 2 - 1, inset));
          uv.push(i / nu, shell === 0 ? j / nv : 0.5);
        }
      for (let i = 0; i < nu; i++)
        for (let j = 0; j < nv; j++) {
          const a = start + i * (nv + 1) + j;
          const b = a + nv + 1;
          if (shell === 0) idx.push(a, a + 1, b, b, a + 1, b + 1);
          else idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const rim = (side: 1 | -1) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          Array.from({ length: 41 }, (_, i) => new THREE.Vector3(...at(i / 40, side, 0.03))),
        ),
        100, 0.05, 10,
      );
    return { hull: geo, rims: [rim(1), rim(-1)] };
  }, []);
  return (
    <group position={[0, 0.02, 0]}>
      <mesh geometry={hull} castShadow receiveShadow><Glaze map={map} /></mesh>
      {rims.map((g, i) => (
        <mesh key={i} geometry={g} castShadow><Glaze color={C.white} /></mesh>
      ))}
      {[-0.5, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.05, 0.84]} />
          <Glaze color={C.gold} />
        </mesh>
      ))}
      <group position={[0.02, 0.82, 0.2]} rotation={[0.55, 0.3, -0.62]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.035, 0.035, 1.7, 14]} />
          <Glaze color={C.red} />
        </mesh>
        <mesh position={[0, 0.95, 0]} scale={[0.17, 0.32, 0.035]} castShadow>
          <sphereGeometry args={[1, 28, 20]} />
          <Glaze color={C.red} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- hyɨng · fish ---------- */

const FISH_STRIPES: Stripe[] = [
  [0.3, 0.325, C.white], [0.34, 0.41, C.red], [0.425, 0.45, C.white],
  [0.56, 0.575, C.white], [0.66, 0.675, C.white], [0.75, 0.765, C.white],
];
export function Fish() {
  const map = useStripes(C.gold, FISH_STRIPES);
  const { body, tail, fin, side } = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 64, 48);
    geo.rotateZ(-Math.PI / 2); // poles along x: nose at +x
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const taper = x < 0 ? 1 - 0.42 * x * x : 1;
      p.setXYZ(i, x * 1.05, p.getY(i) * 0.6 * taper, p.getZ(i) * 0.36 * taper);
    }
    geo.computeVertexNormals();
    const solid = (draw: (s: THREE.Shape) => void, depth = 0.05) => {
      const s = new THREE.Shape();
      draw(s);
      const g = new THREE.ExtrudeGeometry(s, {
        depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 20,
      });
      g.translate(0, 0, -depth / 2);
      return g;
    };
    return {
      body: geo,
      tail: solid((s) => {
        s.moveTo(0.12, 0);
        s.quadraticCurveTo(-0.2, 0.16, -0.62, 0.58);
        s.quadraticCurveTo(-0.5, 0.1, -0.36, 0);
        s.quadraticCurveTo(-0.5, -0.1, -0.62, -0.58);
        s.quadraticCurveTo(-0.2, -0.16, 0.12, 0);
      }),
      fin: solid((s) => {
        s.moveTo(0.42, 0);
        s.quadraticCurveTo(0.16, 0.44, -0.42, 0.36);
        s.quadraticCurveTo(-0.3, 0.12, -0.42, -0.06);
        s.lineTo(0.42, 0);
      }),
      side: solid((s) => {
        s.moveTo(0, 0);
        s.quadraticCurveTo(-0.14, -0.3, -0.48, -0.3);
        s.quadraticCurveTo(-0.42, -0.04, 0, 0);
      }, 0.02),
    };
  }, []);
  return (
    <group position={[0.15, 0.86, 0]}>
      <mesh geometry={body} castShadow receiveShadow><Glaze map={map} rough={0.3} /></mesh>
      <mesh geometry={tail} position={[-0.98, 0, 0]} castShadow><Glaze color={C.red} /></mesh>
      <mesh geometry={fin} position={[-0.05, 0.5, 0]} castShadow><Glaze color={C.red} /></mesh>
      <mesh geometry={fin} position={[-0.25, -0.46, 0]} scale={[0.6, -0.6, 1]} castShadow><Glaze color={C.red} /></mesh>
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <mesh geometry={side} position={[0.32, -0.08, s * 0.35]} rotation-y={s * 0.45} castShadow>
            <Glaze color={C.red} />
          </mesh>
          <Ball r={0.13} at={[0.67, 0.12, s * 0.2]} color={C.white} />
          <Ball r={0.07} at={[0.71, 0.13, s * 0.29]} color={C.ink} />
        </group>
      ))}
    </group>
  );
}

/* ---------- fíí · sun ---------- */

export function Sun() {
  return (
    <group position={[0, 0.98, 0]}>
      <mesh scale={[1, 1, 0.55]} castShadow receiveShadow>
        <sphereGeometry args={[0.56, 48, 32]} />
        <Glaze color={C.gold} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const long = i % 2 === 0;
        const d = long ? 0.8 : 0.75;
        return (
          <mesh key={i} position={[Math.sin(a) * d, Math.cos(a) * d, 0]} rotation-z={-a} castShadow>
            <capsuleGeometry args={[0.062, long ? 0.24 : 0.1, 8, 18]} />
            <Glaze color={long ? C.red : C.white} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ---------- və̀ · house ---------- */

const ROOF: V2[] = [
  [1.22, 0.92], [1.18, 0.88], [0.98, 1.12], [0.95, 1.17], [0.72, 1.4], [0.69, 1.45],
  [0.44, 1.7], [0.41, 1.75], [0.14, 2.02], [0, 2.1],
];
const ROOF_STRIPES: Stripe[] = [[0, 0.07, C.white], [0.3, 0.33, C.white], [0.53, 0.56, C.white], [0.77, 0.8, C.white]];
const WALL: V2[] = [[0.84, 0], [0.86, 0.3], [0.86, 0.7], [0.84, 1.1]];
const WALL_STRIPES: Stripe[] = [[0, 0.16, C.cobalt], [0.18, 0.2, C.cobalt]];
export function House() {
  const roof = useLathe(ROOF);
  const wall = useLathe(WALL);
  const roofMap = useStripes(C.gold, ROOF_STRIPES);
  const wallMap = useStripes(C.red, WALL_STRIPES);
  return (
    <group>
      <mesh geometry={wall} castShadow receiveShadow><Glaze map={wallMap} rough={0.7} /></mesh>
      <mesh geometry={roof} castShadow receiveShadow><Glaze map={roofMap} rough={0.65} /></mesh>
      <mesh position={[0, 0.42, 0.83]} scale={[1, 1, 0.28]} castShadow>
        <capsuleGeometry args={[0.24, 0.34, 10, 28]} />
        <Glaze color={C.ink} rough={0.8} />
      </mesh>
      <Ball r={0.11} at={[0, 2.12, 0]} color={C.red} />
    </group>
  );
}

/* ---------- nɨ̀ŋ · eye ---------- */

const EYE_STRIPES: Stripe[] = [
  [0, 0.76, C.white], [0.76, 0.775, C.ink], [0.775, 0.89, C.cobalt], [0.89, 1, C.ink],
];
export function Eye() {
  const map = useStripes(C.white, EYE_STRIPES);
  return (
    <group position={[0, 0.88, 0]}>
      <mesh rotation-x={Math.PI / 2} castShadow receiveShadow>
        <sphereGeometry args={[0.8, 64, 48]} />
        <Glaze map={map} rough={0.15} />
      </mesh>
      <Ball r={0.09} at={[-0.17, 0.2, 0.74]} color={C.white} />
      <mesh rotation-x={-0.55} castShadow>
        <sphereGeometry args={[0.87, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Glaze color={C.red} />
      </mesh>
      <mesh rotation-x={Math.PI - 0.1} castShadow>
        <sphereGeometry args={[0.87, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2.9]} />
        <Glaze color={C.red} />
      </mesh>
    </group>
  );
}

/* ---------- counting beads ---------- */

const BEAD: V2[] = [
  [0.09, -0.2], [0.17, -0.22], [0.27, -0.13], [0.3, 0], [0.27, 0.13], [0.17, 0.22], [0.09, 0.2], [0.08, 0], [0.09, -0.2],
];
function beadStripes(color: string): Stripe[] {
  return [[0.2, 0.235, color], [0.42, 0.455, color]];
}
const BEAD_WHITE = beadStripes(C.white);
const BEAD_INK = beadStripes(C.cobalt);

export function Bead({ color, at, rotation }: { color: string; at: V3; rotation?: V3 }) {
  const geo = useLathe(BEAD, 40);
  const map = useStripes(color, color === C.white ? BEAD_INK : BEAD_WHITE);
  return (
    <mesh geometry={geo} position={at} rotation={rotation} castShadow receiveShadow>
      <Glaze map={map} rough={0.25} />
    </mesh>
  );
}

/** Beads threaded on standing rods, in fives, so 6–9 read as "five and 1–4"
 *  the way Jenjo builds those numbers. */
export function CountingBeads({ count }: { count: number }) {
  const rods = Math.max(1, Math.ceil(count / 5));
  const colors = [C.cobalt, C.red, C.leaf, C.white];
  const gap = 0.78;
  return (
    <group>
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <boxGeometry args={[rods * gap + 0.12, 0.14, 0.8]} />
        <Glaze color={C.ink} />
      </mesh>
      {Array.from({ length: rods }, (_, r) => {
        const x = (r - (rods - 1) / 2) * gap;
        const n = Math.min(5, count - r * 5);
        return (
          <group key={r} position={[x, 0.14, 0]}>
            <mesh position={[0, 1.08, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 2.16, 16]} />
              <Glaze color={C.cream} />
            </mesh>
            {Array.from({ length: n }, (_, i) => (
              <Bead key={i} color={colors[r % 4]} at={[0, 0.22 + i * 0.41, 0]} />
            ))}
          </group>
        );
      })}
    </group>
  );
}

/* ---------- registry ---------- */

export type ModelId =
  | 'drum' | 'pot' | 'calabash' | 'tortoise' | 'boat' | 'fish'
  | 'sun' | 'house' | 'eye' | 'beads' | 'letter';

export function Model({ id }: { id: ModelId }) {
  switch (id) {
    case 'drum': return <Drum />;
    case 'pot': return <Pot />;
    case 'calabash': return <Calabash />;
    case 'tortoise': return <Tortoise />;
    case 'boat': return <Boat />;
    case 'fish': return <Fish />;
    case 'sun': return <Sun />;
    case 'house': return <House />;
    case 'eye': return <Eye />;
    case 'beads': return <CountingBeads count={8} />;
    case 'letter': return <Glyph text="ə" color={C.white} side={C.gold} size={1.75} depth={0.32} />;
  }
}
