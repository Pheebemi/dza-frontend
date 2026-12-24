'use client';

import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Stage from './Stage';
import Actor from './Actor';
import { Model, ModelId } from './models';
import { C } from './palette';

interface Props {
  models: ModelId[];
  active: number | null;
  /** Bands side by side (true) or stacked as rows (false). */
  columns: boolean;
}

const COLUMN = 3.1;
const ROW = 2.9;

/** One canvas behind the four lesson bands. The camera is flat (orthographic
 *  framing is emulated with a long lens) so each object sits exactly in the
 *  middle of its CSS band. */
function Frame({ columns, count }: { columns: boolean; count: number }) {
  useFrame(({ camera, size }) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = columns ? (COLUMN * count) / (2 * tan * aspect) : (ROW * count) / (2 * tan);
    const rise = columns ? 0.16 : 0;
    cam.position.set(0, Math.sin(rise) * dist, Math.cos(rise) * dist);
    cam.near = dist * 0.5;
    cam.far = dist * 1.6;
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
  });
  return null;
}

function Placed({ models, active, columns }: Props) {
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const n = models.length;
  return models.map((id, i) => {
    const mid = i - (n - 1) / 2;
    const halfWidth = (ROW * n * aspect) / 2;
    const at: [number, number, number] = columns
      ? [mid * COLUMN, -1.5, 0]
      : [halfWidth - 1.35, -mid * ROW - 1, 0];
    return (
      <group key={id} position={at}>
        <Actor position={[0, 0, 0]} turn={id === 'letter' ? -0.4 : id === 'house' ? 0.35 : -0.2} scale={columns ? 0.98 : 0.92} selected={active === i} delay={i * 0.1}>
          <group rotation-x={columns ? 0 : 0.16}>
            <Model id={id} />
          </group>
        </Actor>
        {columns && (
          <mesh rotation-x={-Math.PI / 2} receiveShadow>
            <planeGeometry args={[COLUMN, 5]} />
            <shadowMaterial color={C.ink} opacity={0.34} />
          </mesh>
        )}
      </group>
    );
  });
}

export default function LessonScene(props: Props) {
  return (
    <Stage camera={{ position: [0, 3, 40], fov: 9 }} shadowSpan={8}>
      <Frame columns={props.columns} count={props.models.length} />
      <Placed {...props} />
    </Stage>
  );
}
