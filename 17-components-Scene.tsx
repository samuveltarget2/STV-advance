'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { samples } from './samples';

function texture(s: (typeof samples)[number]) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 960;
  const g = c.getContext('2d')!;
  g.fillStyle = s.color; g.fillRect(0, 0, 768, 960);
  g.strokeStyle = '#d4af5a'; g.lineWidth = 36;
  g.beginPath(); g.arc(560, 280, 230, -1.2, 2.4); g.stroke();
  g.fillStyle = '#fff'; g.font = 'bold 100px Arial'; g.fillText(s.brand, 50, 660, 668);
  g.font = '50px Arial'; g.fillText(s.line, 50, 750, 668);
  g.fillStyle = '#d4af5a'; g.font = '34px Arial'; g.fillText('SAMPLE · ' + s.type, 50, 890);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function Dust() {
  const ref = useRef<THREE.Points>(null);
  const pos = useMemo(() => new Float32Array(900).map(() => (Math.random() - 0.5) * 14), []);
  useFrame((_, d) => { ref.current!.rotation.y += d * 0.03; });
  return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry><pointsMaterial size={0.03} color="#f0d48a" /></points>;
}

type Props = { items: typeof samples; onPick: (i: number) => void };
function Panels({ items, onPick }: Props) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const maps = useMemo(() => items.map(texture), [items]);
  useEffect(() => () => maps.forEach(m => m.dispose()), [maps]);
  useFrame(({ pointer, camera }, d) => {
    group.current!.rotation.y += d * 0.15;
    core.current!.rotation.x += d * 0.3; core.current!.rotation.y += d * 0.4;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 1.2, 3, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.6 + pointer.y * 0.6, 3, d);
    camera.lookAt(0, 0, 0);
  });
  return <>
    <mesh ref={core}><torusKnotGeometry args={[0.8, 0.22, 180, 24]} /><meshStandardMaterial color="#c9a24a" metalness={0.85} roughness={0.25} /></mesh>
    <group ref={group}>
      {maps.map((map, i) => {
        const a = (i / maps.length) * Math.PI * 2;
        return <mesh key={i} position={[Math.sin(a) * 3.6, 0, Math.cos(a) * 3.6]} rotation={[0, a, 0]}
          onClick={e => { e.stopPropagation(); onPick(i); }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}>
          <planeGeometry args={[1.6, 2]} /><meshBasicMaterial map={map} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>;
      })}
    </group>
  </>;
}

export default function Scene({ items, onPick }: Props) {
  return <Canvas dpr={[1, 2]} camera={{ position: [0, 0.6, 8], fov: 45 }}>
    <ambientLight intensity={0.6} />
    <pointLight position={[3, 3, 3]} intensity={60} color="#ffffff" />
    <pointLight position={[-4, -2, 2]} intensity={60} color="#2f66ff" />
    <Dust />
    <Panels items={items} onPick={onPick} />
  </Canvas>;
}
