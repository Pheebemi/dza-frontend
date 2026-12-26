'use client';

import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Stage from './Stage';
import Cloth, { Band } from './Cloth';
import Actor from './Actor';
import { Model, ModelId } from './models';
import { C } from './palette';

export interface HeroItem {
  id: ModelId;
  /** Column (0–2, one per colour band) and row (0 back, 1 front). */
  col: 0 | 1 | 2;
  row: 0 | 1;
  turn: number;
  scale: number;
}

interface Props {
  items: HeroItem[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** DOM labels that follow the objects, keyed by item id. */
  labels: React.RefObject<Map<string, HTMLElement>>;
  /** Side-by-side with text (cobalt field on the left) or full-width bands. */
  wide: boolean;
}

const BAND = 2.55;
const PITCH = BAND + 0.075;
const COLOURS: Band[] = [
  { color: C.red, width: BAND, trim: C.gold },
  { color: C.gold, width: BAND, trim: C.red },
  { color: C.leaf, width: BAND, trim: C.gold },
];
const FIELD = 15;
const EDGE = 9;
const BANDS: Band[] = [{ color: C.cobalt, width: FIELD }, ...COLOURS, { color: C.cobalt, width: EDGE }];
const LEFT = -FIELD - 0.075; // so the first colour band starts at x = 0
const ROW_Z = [-1.35, 2.75];

const place = (item: HeroItem): [number, number, number] => [
  item.col * PITCH + BAND / 2,
  0,
  ROW_Z[item.row],
];

function Rig({ items, labels, wide, children }: Pick<Props, 'items' | 'labels' | 'wide'> & { children: React.ReactNode }) {
  const size = useThree((s) => s.size);
  const span = PITCH * 3;
  const aspect = size.width / Math.max(1, size.height);

  useFrame(({ camera, pointer }, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    // Far enough back that all three bands fit in the space they are given.
    const need = wide ? (span + 0.4) / (0.6 * 2 * tan * aspect) : (span + 0.9) / (2 * tan * aspect);
    const dist = Math.max(need, wide ? 12.5 : 11);
    const half = dist * tan * aspect;
    const cx = wide ? span - half + 1.15 : span / 2 - 0.04;
    const k = 1 - Math.exp(-4 * Math.min(dt, 0.1));
    const px = cx + pointer.x * 0.35;
    const elev = wide ? 0.5 : 0.6;
    const y = Math.sin(elev) * dist + pointer.y * 0.25;
    const z = Math.cos(elev) * dist + 0.7;
    const first = cam.userData.placed !== true;
    cam.position.set(
      first ? px : THREE.MathUtils.lerp(cam.position.x, px, k),
      first ? y : THREE.MathUtils.lerp(cam.position.y, y, k),
      first ? z : THREE.MathUtils.lerp(cam.position.z, z, k),
    );
    cam.userData.placed = true;
    cam.lookAt(cx, 0.3, 0.7);
    cam.updateMatrixWorld();

    const v = new THREE.Vector3();
    for (const item of items) {
      const el = labels.current.get(item.id);
      if (!el) continue;
      const [x, , pz] = place(item);
      v.set(x, 0, pz + 0.95).project(cam);
      // Keep the whole label on screen.
      const pad = el.offsetWidth / 2 + 8;
      const left = THREE.MathUtils.clamp(((v.x + 1) / 2) * size.width, pad, size.width - pad);
      el.style.transform = `translate(-50%, 0) translate(${left}px, ${((1 - v.y) / 2) * size.height}px)`;
      el.style.opacity = '1';
    }
  });

  return children;
}

export default function HeroScene({ items, selected, onSelect, labels, wide }: Props) {
  return (
    <Stage camera={{ position: [4, 6, 14], fov: 27, target: [4, 0.7, 0] }} shadowSpan={9} onMiss={() => onSelect(null)}>
      <Rig items={items} labels={labels} wide={wide}>
        <Cloth bands={BANDS} left={LEFT} />
        {items.map((item, i) => (
          <Actor
            key={item.id}
            position={place(item)}
            turn={item.turn}
            scale={item.scale}
            selected={selected === item.id}
            delay={0.15 + i * 0.11}
            onSelect={() => onSelect(selected === item.id ? null : item.id)}
          >
            <Model id={item.id} />
          </Actor>
        ))}
      </Rig>
    </Stage>
  );
}
