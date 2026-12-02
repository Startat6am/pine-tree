import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, RoundedBox, useGLTF } from '@react-three/drei';
import { Gift, Plus, RotateCcw, X, Check, Eye, EyeOff } from 'lucide-react';
import spruceTreeUrl from './spruce-tree.glb';

const starterGifts = [
  { id: 'gift-1', title: 'Маленькое чудо', recipient: 'Для тебя', message: 'Пусть новый год принесёт много поводов улыбаться. Счастливого 2027!', color: '#b83232', ribbon: '#e8c77a' },
  { id: 'gift-2', title: 'Сюрприз', recipient: 'Для тебя', message: 'Ты можешь всё. Пусть 2027 станет твоим годом!', color: '#d2a64d', ribbon: '#f5e6bd' },
  { id: 'gift-3', title: 'Тёплое пожелание', recipient: 'Для тебя', message: 'Больше радости, вдохновения и незабываемых моментов!', color: '#315b45', ribbon: '#e8c77a' },
];

class TreeErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('Grab3D tree failed to load:', error); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function ProceduralTree() {
  return <group position={[0, 0, 0]}>
    <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.16, 0.2, 1.1, 12]} /><meshStandardMaterial color="#69452b" roughness={0.9} /></mesh>
    {[0,1,2,3,4].map((level) => <mesh key={level} position={[0, 0.9 + level * 0.72, 0]} castShadow receiveShadow>
      <coneGeometry args={[1.75 - level * 0.29, 1.55, 10]} />
      <meshStandardMaterial color={level % 2 ? "#17442d" : "#1d5035"} roughness={0.92} />
    </mesh>)}
  </group>;
}

function Tree() {
  const { scene } = useGLTF(spruceTreeUrl);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);
  const ornaments = useMemo(() => {
    const items = [];
    const palette = ['#c63d35', '#e3bd68', '#eee7d6', '#426b83', '#b98a4e'];
    for (let level = 0; level < 8; level++) {
      const y = 0.72 + level * 0.86 + (level === 7 ? 0.12 : 0);
      const radius = (1.62 - level * 0.195) * 2 + (level >= 3 ? (level === 6 ? 0.95 : level === 7 ? 0.85 : 0.15 + (level - 3) * 0.3) : 0);
      const count = 8 + level * 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + level * 0.42;
        const color = palette[(i + level * 2) % palette.length];
        const size = i % 4 === 0 ? 0.145 : 0.12;
        items.push({ position: [Math.cos(a) * radius, y + Math.sin(i * 5.7) * 0.08, Math.sin(a) * radius], color, size });
      }
    }
    return items;
  }, []);
  const lights = useMemo(() => Array.from({ length: 54 }, (_, i) => {
    const t = i / 53;
    const a = t * Math.PI * 2 * 5.2;
    const radius = (1.62 - t * 1.43) * 2;
    return [Math.cos(a) * radius, 0.55 + t * 6.65, Math.sin(a) * radius];
  }), []);
  return <group scale={0.5625}>
    <primitive object={model} scale={1.75} position={[0, 0, 0]} />
    {ornaments.map((item, i) => <group key={i} position={item.position}>
      <mesh castShadow>
        <sphereGeometry args={[item.size, 20, 20]} />
        <meshStandardMaterial color={item.color} metalness={0.72} roughness={0.18} />
      </mesh>
      <mesh position={[0, item.size * 0.92, 0]}>
        <cylinderGeometry args={[0.035, 0.045, 0.055, 8]} />
        <meshStandardMaterial color="#d9bd79" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, item.size * 1.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.035, 0.009, 6, 12]} />
        <meshStandardMaterial color="#e8d8ae" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>)}
    {lights.map((position, i) => <mesh key={i} position={position}>
      <sphereGeometry args={[0.035, 10, 10]} />
      <meshStandardMaterial color={i % 3 === 0 ? '#f5d98b' : '#f0e5bd'} emissive={i % 3 === 0 ? '#f5bd54' : '#c9b879'} emissiveIntensity={1.8} />
    </mesh>)}
    <mesh position={[0, 7.48, 0]}><octahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color="#e8c77a" emissive="#a77a26" emissiveIntensity={0.35} metalness={0.8} /></mesh>
    <pointLight position={[0, 7.5, 0]} color="#f4d58c" intensity={1.2} distance={3} />
  </group>;
}

function ResponsiveCamera() {
  const { camera, size } = useThree();
  const isMobile = size.width < 700;
  useEffect(() => {
    camera.position.set(...(isMobile ? [8.5, 6.4, 11.5] : [7, 5.2, 9]));
    camera.fov = isMobile ? 43 : 36;
    camera.updateProjectionMatrix();
  }, [camera, isMobile]);
  return <OrbitControls makeDefault enablePan={false} target={isMobile ? [0, 1.05, 0] : [0, 0, 0]} minDistance={6} maxDistance={15} minPolarAngle={0.55} maxPolarAngle={1.48} />;
}

function GiftBox({ gift, index, onOpen }) {
  const lid = useRef();
  const progress = useRef(0);
  const notified = useRef(false);
  const [opening, setOpening] = useState(false);
  const angle = -Math.PI / 2 + index * 0.78;
  const radius = 1.75 + Math.floor(index / 7) * 0.85;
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

function Scene({ gifts, onOpen }) {
  return <Canvas camera={{ position: [7,5.2,9], fov: 36 }} shadows dpr={[1,2]}>
    <ResponsiveCamera />
    <fog attach="fog" args={['#101812', 12, 25]} />
    <ambientLight intensity={1.1} />
    <directionalLight position={[5,9,6]} intensity={2.2} castShadow shadow-mapSize={[2048,2048]} />
    <pointLight position={[-5,3,-4]} color="#d3a85e" intensity={32} distance={14} />
    <TreeErrorBoundary fallback={<ProceduralTree />}>
      <Suspense fallback={<ProceduralTree />}><Tree /></Suspense>
    </TreeErrorBoundary>
    {gifts.map((gift,i) => <GiftBox key={gift.id} gift={gift} index={i} onOpen={onOpen} />)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.06,0]} receiveShadow>
      <circleGeometry args={[5.2,64]} /><meshStandardMaterial color="#18251c" roughness={0.94} />
    </mesh>
    <ContactShadows position={[0,-0.045,0]} opacity={0.48} scale={12} blur={2.5} far={5} />
    <Environment preset="city" />
  </Canvas>;
}

function GiftForm({ onSave, onClose }) {
  const [title,setTitle] = useState('');
  const [recipient,setRecipient] = useState('');
  const [message,setMessage] = useState('');
  const [color,setColor] = useState('#b83232');
  return <div className="modal-backdrop" onMouseDown={onClose}><form className="modal" onSubmit={(e) => { e.preventDefault(); onSave({ title: title || 'Подарок', recipient: recipient || 'Для тебя', message: message || 'Счастливого 2027!', color, ribbon: '#e8c77a' }); }} onMouseDown={e=>e.stopPropagation()}>
    <button className="close" type="button" onClick={onClose}><X size={18}/></button>
    <span className="eyebrow">НОВОГОДНИЙ СЮРПРИЗ</span><h2>Создать подарок</h2>
    <label>Название<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Например, для Маши" /></label>
    <label>Получатель<input value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder="Имя получателя" /></label>
    <label>Что внутри?<textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Пожелание, промокод или ссылка…" rows={4}/></label>
    <label>Цвет коробки<div className="colors">{['#b83232','#d2a64d','#315b45','#334e79','#9b6b86'].map(c=><button type="button" key={c} className={color===c?'selected':''} style={{background:c}} onClick={()=>setColor(c)}/>)}</div></label>
    <button className="primary full" type="submit"><Plus size={17}/> Добавить под ёлку</button>
  </form></div>;
}

function OpenGift({ gift, onClose }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal opened" onMouseDown={e=>e.stopPropagation()}>
    <button className="close" onClick={onClose}><X size={18}/></button>
    <div className="opened-icon"><Gift size={32}/></div><span className="eyebrow">ДЛЯ {gift.recipient.toUpperCase()}</span>
    <h2>{gift.title}</h2><p className="gift-message">{gift.message}</p>
    <button className="primary full" onClick={onClose}>Спасибо! <Check size={17}/></button>
  </div></div>;
}

export default function App() {
  const [gifts,setGifts] = useState(() => {
    try {
      const encoded = new URLSearchParams(window.location.search).get('gifts');
      if (encoded) {
        const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
      }
      return JSON.parse(localStorage.getItem('pine-tree-gifts')) || starterGifts;
    } catch { return starterGifts; }
  });
  const [showForm,setShowForm] = useState(false);
  const [opened,setOpened] = useState(null);
  const [showInterface,setShowInterface] = useState(true);

  const addGift = (gift) => {
    const next = [...gifts,{...gift,id: crypto.randomUUID()}];
    setGifts(next);
    localStorage.setItem('pine-tree-gifts',JSON.stringify(next));
    setShowForm(false);
  };
  return <main className={`app${showInterface ? '' : ' immersive'}`}>
    <div className="year" aria-hidden="true">2027</div>
    {showInterface && <>
      <section className="hero"><span className="eyebrow">С НОВЫМ ГОДОМ</span><h1>Пусть чудеса<br/><em>случаются.</em></h1><p>Вращай ёлку, выбирай подарок и открой своё маленькое чудо.</p></section>
    </>}
    <div className="scene"><Scene gifts={gifts} onOpen={setOpened}/></div>
    {showInterface && <>
      <div className="scene-hint"><RotateCcw size={14}/> Перетаскивай, чтобы вращать</div>
      <section className="gift-dock"><div className="dock-copy"><span className="eyebrow">ПОД ЁЛКОЙ</span><strong>{gifts.length} {gifts.length===1?'подарок':gifts.length<5?'подарка':'подарков'} ждут тебя</strong></div><button className="primary" onClick={()=>setShowForm(true)}><Plus size={17}/> Добавить подарок</button></section>
      <footer><span>MADE WITH A LITTLE MAGIC</span><span>✳ &nbsp; 2027</span></footer>
    </>}
    <button className="view-toggle" onClick={()=>setShowInterface(value=>!value)} aria-label={showInterface ? 'Скрыть интерфейс' : 'Показать интерфейс'} title={showInterface ? 'Скрыть интерфейс' : 'Показать интерфейс'}>
      {showInterface ? <EyeOff size={18}/> : <Eye size={18}/>}
    </button>
    {showForm&&<GiftForm onSave={addGift} onClose={()=>setShowForm(false)}/>}
    {opened&&<OpenGift gift={opened} onClose={()=>setOpened(null)}/>}
  </main>;
}
