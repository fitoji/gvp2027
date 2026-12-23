import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useRef, useMemo } from "react";
import * as THREE from "three";
import mileiLabel from "@/assets/milei_label.png";
import { useIsViceTheme } from "@/lib/theme";

// The tropical diorama stays independent from the radio player.
function PalmFrond({ index }: { index: number }) {
  const geometry = useMemo(() => {
    const points: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const width = Math.sin(t * Math.PI) * 0.42 * (i % 2 ? 0.76 : 1);
      const x = t * 2.25;
      const y = Math.sin(t * Math.PI) * 0.38 - t * t * 0.85;
      points.push(x, y, -width, x, y + 0.055, 0, x, y, width);
      if (i < 18) {
        const n = i * 3;
        indices.push(n, n + 3, n + 1, n + 1, n + 3, n + 4,
          n + 1, n + 4, n + 2, n + 2, n + 4, n + 5);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group rotation={[0, index * Math.PI / 4, index % 2 ? 0.15 : -0.08]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={index % 2 ? "#58ed68" : "#18b95b"} side={THREE.DoubleSide} flatShading />
      </mesh>
      <Line points={[[0, 0.06, 0], [0.8, 0.3, 0], [1.5, -0.02, 0], [2.2, -0.74, 0]]} color="#c8ff60" lineWidth={2} />
    </group>
  );
}

function Palm() {
  const crown = useRef<THREE.Group>(null);
  const trunk = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.65, 0, 0), new THREE.Vector3(-0.8, 1, 0),
    new THREE.Vector3(-0.55, 2, 0), new THREE.Vector3(0, 3.25, 0),
  ]), []);
  useFrame((s) => {
    if (crown.current) crown.current.rotation.z = Math.sin(s.clock.elapsedTime * 1.3) * 0.055;
  });
  return (
    <group position={[-0.55, -0.55, -0.45]}>
      <mesh>
        <tubeGeometry args={[trunk, 24, 0.19, 8, false]} />
        <meshStandardMaterial color="#b67440" flatShading />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const point = trunk.getPoint(i / 12);
        return <mesh key={i} position={point} rotation={[Math.PI / 2, 0, -0.15]}>
          <torusGeometry args={[0.195, 0.025, 4, 10]} />
          <meshStandardMaterial color="#e5a466" />
        </mesh>;
      })}
      <group ref={crown} position={[0, 3.25, 0]} rotation={[0, 0.25, 0]}>
        {Array.from({ length: 8 }, (_, i) => <PalmFrond key={i} index={i} />)}
        {[-0.25, 0.25].map((x) => <mesh key={x} position={[x, -0.17, 0.17]}>
          <sphereGeometry args={[0.25, 12, 10]} />
          <meshStandardMaterial color="#87502d" roughness={0.9} />
        </mesh>)}
        {/* Oversized shades give the palm its own personality. */}
        <group position={[0, 0.02, 0.55]} rotation={[0.05, 0, -0.12]}>
          {[-0.36, 0.36].map((x) => <group key={x} position={[x, 0, 0]}>
            <mesh scale={[1, 0.72, 0.23]}><sphereGeometry args={[0.36, 16, 12]} /><meshStandardMaterial color="#fc48ad" /></mesh>
            <mesh position={[0, 0, 0.075]} scale={[1, 0.67, 0.1]}><sphereGeometry args={[0.29, 16, 12]} /><meshStandardMaterial color="#151a36" metalness={0.4} roughness={0.2} /></mesh>
            <Line points={[[-0.15, 0.11, 0.11], [-0.04, 0.18, 0.11]]} color="#83f3ef" lineWidth={3} />
          </group>)}
          <mesh><boxGeometry args={[0.2, 0.08, 0.08]} /><meshStandardMaterial color="#fc48ad" /></mesh>
        </group>
      </group>
    </group>
  );
}

// One smiling face in the sky: a sun in Classic, a moon in Vice 80s.
function SmilingSky({ moon }: { moon: boolean }) {
  const sky = useRef<THREE.Group>(null);
  const { gl } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const smile = useMemo(() => Array.from({ length: 17 }, (_, i) => {
    const angle = Math.PI + i / 16 * Math.PI;
    return new THREE.Vector3(Math.cos(angle) * 0.31, Math.sin(angle) * 0.24 - 0.03, 0.64);
  }), []);
  const faceColor = moon ? "#2b1c4f" : "#392033";
  const cheekColor = moon ? "#f4a9c8" : "#ff816b";

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        pointer.current.x = 0;
        pointer.current.y = 0;
        return;
      }
      const rect = gl.domElement.getBoundingClientRect();
      pointer.current.x = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1.5, 1.5);
      pointer.current.y = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1.5, 1.5);
    };
    window.addEventListener("pointermove", onPointerMove);
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [gl]);

  useFrame((s, delta) => {
    if (!sky.current) return;
    sky.current.position.y = 4.1 + Math.sin(s.clock.elapsedTime * 1.1) * 0.09;
    // Look toward the cursor with frame-rate independent smoothing; the face sits on +Z.
    const smoothing = 1 - Math.exp(-delta * 9);
    const targetX = -0.16 + pointer.current.y * 0.32;
    const targetY = pointer.current.x * 0.55;
    const targetZ = 0.12 - pointer.current.x * 0.08;
    sky.current.rotation.x += (targetX - sky.current.rotation.x) * smoothing;
    sky.current.rotation.y += (targetY - sky.current.rotation.y) * smoothing;
    sky.current.rotation.z += (targetZ - sky.current.rotation.z) * smoothing;
  });
  // Separate keyed subtrees: React Three Fiber must unmount the whole body and face
  // when the theme flips, or it can reuse stale meshes (moon with sun rays, missing face).
  const face = <>
    {[-0.23, 0.23].map((x) => <group key={x}>
      <mesh position={[x, 0.18, 0.61]} scale={[1, 1.4, 0.5]}><sphereGeometry args={[0.065, 12, 8]} /><meshBasicMaterial color={faceColor} /></mesh>
      <mesh position={[x * 1.5, -0.06, 0.57]} scale={[1, 0.55, 0.25]}><sphereGeometry args={[0.12, 12, 8]} /><meshBasicMaterial color={cheekColor} /></mesh>
    </group>)}
    <Line points={smile} color={faceColor} lineWidth={4} />
  </>;
  return <group ref={sky} position={[-2.1, 4.1, -1.1]} rotation={[-0.16, 0, 0.12]}>
    {moon ? (
      <group key="moon">
        <mesh><sphereGeometry args={[0.86, 24, 16]} /><meshBasicMaterial color="#fff3b0" transparent opacity={0.18} /></mesh>
        <mesh><sphereGeometry args={[0.68, 24, 16]} /><meshBasicMaterial color="#fff3b0" /></mesh>
        {[
          { x: -0.4, y: 0.36, z: 0.42, r: 0.12 },
          { x: 0.38, y: 0.42, z: 0.38, r: 0.085 },
          { x: -0.02, y: 0.5, z: 0.46, r: 0.07 },
        ].map((crater) => <mesh key={crater.x} position={[crater.x, crater.y, crater.z]} scale={[1, 0.85, 0.22]}>
          <sphereGeometry args={[crater.r, 12, 8]} /><meshBasicMaterial color="#e6d28a" />
        </mesh>)}
        {face}
      </group>
    ) : (
      <group key="sun">
        <mesh><sphereGeometry args={[0.68, 24, 16]} /><meshBasicMaterial color="#ffcf43" /></mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const angle = i / 12 * Math.PI * 2;
          return <mesh key={`ray-${i}`} position={[Math.cos(angle) * 0.98, Math.sin(angle) * 0.98, 0]} rotation={[0, 0, angle - Math.PI / 2]}>
            <coneGeometry args={[0.1, 0.3, 5]} /><meshBasicMaterial color="#ffb62c" />
          </mesh>;
        })}
        {face}
      </group>
    )}
  </group>;
}

function BeachChair() {
  return <group position={[1.15, -0.5, 0.65]} rotation={[0, -0.3, 0]} scale={0.85}>
    <group rotation={[-0.36, 0, 0]} position={[0, 0.95, -0.3]}>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[(i - 3) * 0.13, 0, 0]}>
        <boxGeometry args={[0.13, 1.25, 0.035]} /><meshStandardMaterial color={i % 2 ? "#fff1d5" : "#ff54a9"} />
      </mesh>)}
      {[-0.51, 0.51].map((x) => <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.07, 1.4, 0.07]} /><meshStandardMaterial color="#f9dfb7" /></mesh>)}
    </group>
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[(i - 3) * 0.13, 0.45, 0.24]}>
      <boxGeometry args={[0.13, 0.04, 0.9]} /><meshStandardMaterial color={i % 2 ? "#fff1d5" : "#ff54a9"} />
    </mesh>)}
    {[-0.51, 0.51].map((x) => <group key={x}>
      {[-0.65, 0.65].map((angle) => <mesh key={angle} position={[x, 0.33, 0.13]} rotation={[angle, 0, 0]}><boxGeometry args={[0.07, 0.85, 0.07]} /><meshStandardMaterial color="#f9dfb7" /></mesh>)}
      <mesh position={[x, 0.68, 0.05]}><boxGeometry args={[0.09, 0.07, 0.85]} /><meshStandardMaterial color="#f9dfb7" /></mesh>
    </group>)}
    <group position={[0.88, 0, 0.32]}>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.06, 0.08, 0.44, 8]} /><meshStandardMaterial color="#d5a56e" /></mesh>
      <mesh position={[0, 0.46, 0]}><cylinderGeometry args={[0.38, 0.38, 0.06, 20]} /><meshStandardMaterial color="#f9dfb7" /></mesh>
      <mesh position={[0, 0.64, 0]} scale={[1, 1.1, 1]}><sphereGeometry args={[0.17, 16, 12]} /><meshStandardMaterial color="#9b5935" /></mesh>
      <mesh position={[0, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.115, 0.027, 8, 20]} /><meshStandardMaterial color="#dce6db" metalness={0.65} /></mesh>
      <mesh position={[0, 0.775, 0]}><cylinderGeometry args={[0.095, 0.095, 0.012, 16]} /><meshStandardMaterial color="#537c2d" /></mesh>
      <mesh position={[0.05, 0.93, 0]} rotation={[0, 0, -0.25]}><cylinderGeometry args={[0.012, 0.012, 0.36, 8]} /><meshStandardMaterial color="#e3eee8" metalness={0.8} /></mesh>
    </group>
  </group>;
}

function Ocean() {
  const sea = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (sea.current) sea.current.position.y = -1.02 + Math.sin(s.clock.elapsedTime * 1.2) * 0.035;
  });
  return <group>
    <mesh ref={sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.02, 0]}>
      <circleGeometry args={[4.05, 80]} /><meshStandardMaterial color="#12b9cd" metalness={0.25} roughness={0.3} />
    </mesh>
    <mesh position={[0, -1.19, 0]}><cylinderGeometry args={[4.05, 3.85, 0.34, 80]} /><meshStandardMaterial color="#067d9d" /></mesh>
    {[2.4, 2.85, 3.4, 3.95].map((radius, index) => <mesh key={radius} position={[0, -0.96 + index * 0.005, 0]} rotation={[-Math.PI / 2, 0, index * 0.25]} scale={[1, 0.9, 1]}>
      <torusGeometry args={[radius, 0.018, 4, 80]} /><meshBasicMaterial color={index % 2 ? "#61e7e9" : "#b8fbec"} transparent opacity={0.65} />
    </mesh>)}
    {Array.from({ length: 10 }, (_, i) => {
      const angle = i * 2.4;
      const radius = 2.9 + (i % 3) * 0.25;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      return <Line key={i} points={[[x - 0.16, -0.93, z], [x, -0.91, z + 0.04], [x + 0.16, -0.93, z]]} color="#b4fff1" lineWidth={2} />;
    })}
  </group>;
}

function TropicalIsland({ moon }: { moon: boolean }) {
  const ready = useRef(false);
  useFrame(({ gl }) => {
    if (!ready.current) {
      gl.domElement.closest("[data-tropical-island]")?.setAttribute("data-scene-ready", "true");
      ready.current = true;
    }
  });
  return <>
    <Ocean />
    <mesh position={[0, -0.82, 0]} scale={[1, 0.22, 0.82]}><sphereGeometry args={[2.25, 40, 16]} /><meshStandardMaterial color="#efbd77" flatShading /></mesh>
    <mesh position={[0, -0.7, 0]} scale={[1, 0.16, 0.82]}><sphereGeometry args={[2.12, 40, 16]} /><meshStandardMaterial color="#ffe1a0" flatShading /></mesh>
    <Palm />
    <SmilingSky moon={moon} />
    <BeachChair />
    {Array.from({ length: 22 }, (_, i) => {
      const angle = i * 2.4;
      const radius = 1.4 + (i % 4) * 0.13;
      return <mesh key={i} position={[Math.cos(angle) * radius, -0.5, Math.sin(angle) * radius * 0.75]} rotation={[-Math.PI / 2, 0, angle]}>
        <circleGeometry args={[0.018 + (i % 3) * 0.01, 5]} /><meshBasicMaterial color="#cc9456" />
      </mesh>;
    })}
  </>;
}

export function PalmScene() {
  const moon = useIsViceTheme();
  return (
    <div className="h-full w-full" role="img" aria-label={`Isla tropical 3D con palmera de anteojos, mar, ${moon ? "luna" : "sol"} sonriente y reposera con mate`} data-tropical-island>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 5.8, 14], fov: 42 }} onCreated={({ camera }) => camera.lookAt(0, 1.2, 0)}>
        <ambientLight intensity={1.4} />
        <hemisphereLight args={["#c3f8ff", "#e4a25e", 1.4]} />
        <directionalLight position={[3, 7, 5]} intensity={2} color="#fff2cc" />
        <TropicalIsland moon={moon} />
      </Canvas>
    </div>
  );
}

function DiscLabel() {
  const tex = useTexture(mileiLabel);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
  }, [tex]);
  return (
    <mesh position={[0, 0.033, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.71, 64]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

function Turntable({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  const disc = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (disc.current && playing) disc.current.rotation.y -= d * 3.5;
    if (arm.current) {
      const target = playing ? -0.45 : 0;
      arm.current.rotation.y += (target - arm.current.rotation.y) * 0.08;
    }
  });
  return (
    <group
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
      rotation={[0.5, -0.4, 0]}
    >
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[5, 0.4, 4]} />
        <meshStandardMaterial color="#1a0b2e" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[-0.5, 0.0, 0]}>
        <cylinderGeometry args={[1.75, 1.75, 0.1, 64]} />
        <meshStandardMaterial color="#888" metalness={0.9} roughness={0.2} />
      </mesh>
      <group ref={disc} position={[-0.5, 0.08, 0]}>
        <mesh>
          <cylinderGeometry args={[1.65, 1.65, 0.04, 64]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.74, 0.74, 0.01, 64]} />
          <meshStandardMaterial color="#39ff88" />
        </mesh>
        <DiscLabel />
        <mesh position={[1.2, 0.032, 0]}>
          <boxGeometry args={[0.25, 0.01, 0.12]} />
          <meshStandardMaterial color="#ff3db8" />
        </mesh>
      </group>
      <group ref={arm} position={[1.9, 0.15, -1.3]}>
        <mesh>
          <cylinderGeometry args={[0.22, 0.22, 0.3, 24]} />
          <meshStandardMaterial color="#ff3db8" metalness={0.6} />
        </mesh>
        <mesh position={[-0.35, 0.15, 1.1]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.07, 0.07, 2.4]} />
          <meshStandardMaterial color="#ddd" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
      <mesh position={[1.9, 0.0, 1.4]}>
        <cylinderGeometry args={[0.25, 0.25, 0.15, 24]} />
        <meshStandardMaterial color={playing ? "#39ff88" : "#ff3b3b"} emissive={playing ? "#39ff88" : "#ff3b3b"} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export function TurntableScene({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <Canvas camera={{ position: [0, 3, 6.5], fov: 45 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 5, 3]} intensity={40} color="#ff3db8" />
      <pointLight position={[-4, 3, 2]} intensity={30} color="#39ff88" />
      <Suspense fallback={null}>
        <Turntable playing={playing} onToggle={onToggle} />
      </Suspense>
      <OrbitControls enableZoom={false} enablePan={false} />
    </Canvas>
  );
}
