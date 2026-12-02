import { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Gift, Plus, RotateCcw, X, LockKeyhole, Link2, Check } from 'lucide-react';

const starterGifts = [
  { id: 'gift-1', title: 'Маленькое чудо', recipient: 'Для тебя', message: 'Пусть новый год принесёт много поводов улыбаться. Счастливого 2027!', color: '#b83232', ribbon: '#e8c77a' },
  { id: 'gift-2', title: 'Сюрприз', recipient: 'Для тебя', message: 'Ты можешь всё. Пусть 2027 станет твоим годом!', color: '#d2a64d', ribbon: '#f5e6bd' },
  { id: 'gift-3', title: 'Тёплое пожелание', recipient: 'Для тебя', message: 'Больше радости, вдохновения и незабываемых моментов!', color: '#315b45', ribbon: '#e8c77a' },
];

function Tree() {
  const ornaments = useMemo(() => {
    const items = [];
    for (let level = 0; level < 5; level++) {
      const y = 0.9 + level * 0.72;
      const radius = 1.48 - level * 0.235;
      const count = 9 + level * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + level * 0.36;
        const r = radius * 0.88;
        items.push([Math.cos(a) * r, y + Math.sin(i * 7.3) * 0.12, Math.sin(a) * r, (i + level) % 3 === 0 ? '#d9b45f' : (i % 2 ? '#a92e2e' : '#e8dfc9')]);
      }
    }
    return items;
  }, []);
  return <group>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.19, 0.25, 0.7, 12]} /><meshStandardMaterial color="#68452b" roughness={1} /></mesh>
    {[0,1,2,3,4].map((n) => <mesh key={n} position={[0, 0.9 + n * 0.72, 0]}>
      <coneGeometry args={[1.58 - n * 0.25, 1.65, 12]} />
      <meshStandardMaterial color={n % 2 ? '#24513a' : '#1c432f'} roughness={0.92} />
    </mesh>)}
    {ornaments.map((p, i) => <mesh key={i} position={p.slice(0,3)}>
      <sphereGeometry args={[0.075, 16, 16]} />
      <meshStandardMaterial color={p[3]} metalness={0.65} roughness={0.22} />
    </mesh>)}
    <mesh position={[0, 4.65, 0]}><octahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color="#e8c77a" emissive="#a77a26" emissiveIntensity={0.35} metalness={0.8} /></mesh>
    <pointLight position={[0, 4.7, 0]} color="#f4d58c" intensity={1.2} distance={3} />
  </group>;
}

function GiftBox({ gift, index, onOpen }) {
  const lid = useRef();
  const progress = useRef(0);
  const notified = useRef(false);
  const [opening, setOpening] = useState(false);
  const angle = -Math.PI / 2 + index * 0.78;
  const radius = 1.15 + Math.floor(index / 7) * 0.58;
  const p = [Math.cos(angle) * radius, 0.32, Math.sin(angle) * radius + 0.15];
  useFrame((_, delta) => {
    if (!opening || !lid.current) return;
    progress.current = Math.min(1, progress.current + delta / 0.72);
    const t = 1 - Math.pow(1 - progress.current, 3);
    lid.current.rotation.x = -1.45 * t;
    lid.current.position.y = 0.32 + 0.28 * t;
    if (progress.current >= 1 && !notified.current) {
      notified.current = true;
      onOpen(gift);
    }
  });
  return <group position={p} onClick={(e) => {
    e.stopPropagation();
    if (!opening) setOpening(true);
  }}>
    <RoundedBox args={[0.88,0.62,0.78]} radius={0.07} smoothness={3} castShadow>
      <meshStandardMaterial color={gift.color || '#b83232'} roughness={0.34} metalness={0.08} />
    </RoundedBox>
    <mesh position={[0,0,0.01]}><boxGeometry args={[0.12,0.68,0.8]} /><meshStandardMaterial color={gift.ribbon || '#e8c77a'} metalness={0.5} roughness={0.25} /></mesh>
    <group ref={lid} position={[0,0.32,-0.39]}>
      <mesh position={[0,0,0.39]}><boxGeometry args={[0.96,0.13,0.86]} /><meshStandardMaterial color={gift.color || '#b83232'} roughness={0.3} /></mesh>
      <mesh position={[0,0.03,0.39]}><boxGeometry args={[0.98,0.1,0.12]} /><meshStandardMaterial color={gift.ribbon || '#e8c77a'} metalness={0.5} roughness={0.25} /></mesh>
      <mesh position={[0,0.13,0.39]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.16,0.035,8,20]} /><meshStandardMaterial color={gift.ribbon || '#e8c77a'} metalness={0.55} /></mesh>
    </group>
  </group>;
}
}