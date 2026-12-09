'use client';

import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import { particlePositions } from './constellation';

const camera = { position: [0, 0, 6], fov: 44 };
const renderer = { alpha: true, antialias: true, powerPreference: 'low-power' };

function Constellation({ pointer, onReady, onFailure }) {
  const group = useRef(null);
  const gl = useThree((state) => state.gl);
  const ready = useRef(false);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onFailure);
    if (gl.getContext().isContextLost()) onFailure();
    return () => canvas.removeEventListener('webglcontextlost', onFailure);
  }, [gl, onFailure]);

  useFrame((_, delta) => {
    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    const { x, y } = pointer.current;
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, 0.15 - y * 0.16, 5, delta);
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, 0.24 + x * 0.23, 5, delta);
  });

  return (
    <group ref={group} name="Hero constellation" rotation={[0.15, 0.24, 0]}>
      <mesh name="Hero wireframe">
        <icosahedronGeometry args={[1.45, 0]} />
        <meshBasicMaterial wireframe color="#79e5ff" transparent opacity={0.72} toneMapped={false} depthWrite={false} />
      </mesh>
      <points name="Hero particles">
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.027} color="#9fdcff" transparent opacity={0.7} toneMapped={false} depthWrite={false} />
      </points>
    </group>
  );
}

export default function HeroCanvas3D({ active, pointer, onReady, onFailure }) {
  return (
    <Canvas
      data-hero-canvas="webgl"
      dpr={[1, 2]}
      frameloop={active ? 'always' : 'demand'}
      camera={camera}
      gl={renderer}
    >
      <Constellation pointer={pointer} onReady={onReady} onFailure={onFailure} />
    </Canvas>
  );
}
