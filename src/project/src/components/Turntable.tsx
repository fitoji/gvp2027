import { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { useRadio, playRadio, pauseRadio } from '@/radio';

function useSpinning(playing: boolean, speed = 1) {
  const ref = useRef<THREE.Group>(null);
  const current = useRef(0);
  useFrame((_, delta) => {
    const target = playing ? speed : 0;
    current.current += (target - current.current) * Math.min(1, delta * 3);
    if (ref.current) ref.current.rotation.y += current.current * delta;
  });
  return ref;
}

function VinylRecord({ playing }: { playing: boolean }) {
  const groovesRef = useSpinning(playing);
  const labelRef = useSpinning(playing);
  const needleRef = useRef<THREE.Group>(null);
  const [needleDown, setNeedleDown] = useState(false);

  useEffect(() => {
    setNeedleDown(playing);
  }, [playing]);

  useFrame((_, delta) => {
    if (!needleRef.current) return;
    const targetRot = needleDown ? 0.35 : 0.75;
    needleRef.current.rotation.z +=
      (targetRot - needleRef.current.rotation.z) * Math.min(1, delta * 4);
    const targetY = needleDown ? -0.02 : 0.08;
    needleRef.current.position.y +=
      (targetY - needleRef.current.position.y) * Math.min(1, delta * 4);
  });

  const grooves = useMemo(() => {
    const rings: { radius: number; opacity: number }[] = [];
    for (let i = 0; i < 12; i++) {
      rings.push({ radius: 0.75 + i * 0.055, opacity: 0.15 + (i % 3) * 0.12 });
    }
    return rings;
  }, []);

  return (
    <group rotation={[0.5, 0, 0.12]} position={[0, -0.15, 0]}>
      {/* base del tocadiscos */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.35, 3.4]} />
        <meshStandardMaterial color="#16121c" roughness={0.35} metalness={0.4} />
      </mesh>
      {/* plato */}
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[1.55, 1.6, 0.12, 48]} />
        <meshStandardMaterial color="#221d2b" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* disco vinilo */}
      <group ref={groovesRef} position={[0, 0.06, 0]}>
        <mesh>
          <cylinderGeometry args={[1.45, 1.45, 0.04, 64]} />
          <meshStandardMaterial
            color="#0c0a10"
            roughness={0.25}
            metalness={0.6}
          />
        </mesh>
        {grooves.map((g, i) => (
          <mesh key={i} position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[g.radius, g.radius + 0.02, 64]} />
            <meshBasicMaterial
              color="#8b7bb8"
              transparent
              opacity={g.opacity}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
        {/* etiqueta central */}
        <group ref={labelRef}>
          <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.48, 48]} />
            <meshStandardMaterial color="#ff5f2e" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.027, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.1, 24]} />
            <meshBasicMaterial color="#16121c" />
          </mesh>
        </group>
      </group>

      {/* brazo */}
      <group position={[1.55, 0.1, -1.1]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.22, 0.3, 24]} />
          <meshStandardMaterial color="#c9c2d8" metalness={0.85} roughness={0.25} />
        </mesh>
        <group ref={needleRef} position={[0, 0, 0]}>
          <mesh position={[-0.55, 0.08, 0.55]} rotation={[0, -Math.PI / 4, 0]}>
            <boxGeometry args={[0.09, 0.09, 1.7]} />
            <meshStandardMaterial color="#d8d2e6" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[-1.05, 0.02, 1.18]}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial color="#ff5f2e" roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function PalmTree({ playing }: { playing: boolean }) {
  const leavesRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!leavesRef.current) return;
    const t = clock.getElapsedTime();
    const amp = playing ? 0.16 : 0.07;
    leavesRef.current.rotation.z = Math.sin(t * 1.4) * amp;
    leavesRef.current.rotation.x = Math.cos(t * 1.1) * amp * 0.7;
  });

  const leaves = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2;
      return { angle, tilt: 0.85 + (i % 3) * 0.12 };
    });
  }, []);

  return (
    <group position={[0, -1.4, 0]}>
      {/* tronco curvado */}
      {Array.from({ length: 8 }, (_, i) => {
        const t = i / 7;
        return (
          <mesh key={i} position={[Math.sin(t * 1.6) * 0.35, i * 0.38, 0]} rotation={[0, 0, -Math.sin(t * 1.6) * 0.5]}>
            <cylinderGeometry args={[0.17 - t * 0.05, 0.2 - t * 0.05, 0.42, 10]} />
            <meshStandardMaterial color={i % 2 ? '#7a5230' : '#6b4526'} roughness={0.9} />
          </mesh>
        );
      })}
      {/* cocos */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.05 + (i - 1) * 0.16, 3.15, 0.1 * (i - 1)]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color="#5d4023" roughness={0.9} />
        </mesh>
      ))}
      {/* hojas */}
      <group ref={leavesRef} position={[0.42, 3.3, 0]}>
        {leaves.map((leaf, i) => (
          <group key={i} rotation={[leaf.tilt, leaf.angle, 0]}>
            <mesh position={[0, 0, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.28, 2.1, 4, 1]} />
              <meshStandardMaterial
                color={i % 2 ? '#2e9e4f' : '#37b25c'}
                roughness={0.7}
                flatShading
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function FloatingIsland({ playing }: { playing: boolean }) {
  return (
    <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.5}>
      <group>
        {/* isla */}
        <mesh position={[0, -1.75, 0]}>
          <coneGeometry args={[2.1, 1.6, 24]} />
          <meshStandardMaterial color="#4a3b2a" roughness={0.95} flatShading />
        </mesh>
        <mesh position={[0, -1.02, 0]}>
          <cylinderGeometry args={[2.1, 2.15, 0.5, 24]} />
          <meshStandardMaterial color="#3fae57" roughness={0.9} />
        </mesh>
        <PalmTree playing={playing} />
      </group>
    </Float>
  );
}

export function TurntableScene() {
  const { status } = useRadio();
  const playing = status === 'playing' || status === 'loading';
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onError = () => setFailed(true);
    window.addEventListener('gvp-3d-error', onError);
    return () => window.removeEventListener('gvp-3d-error', onError);
  }, []);

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-3xl bg-neutral-900/60 text-4xl">
        🌴
      </div>
    );
  }

  return (
    <Canvas
      camera={{ position: [0, 2.2, 6.2], fov: 42 }}
      dpr={[1, 2]}
      onClick={() => (playing ? pauseRadio() : playRadio())}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            setFailed(true);
          },
          { once: true },
        );
      }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 3]} intensity={1.2} color="#ffd9a0" />
      <pointLight position={[-4, 2, -2]} intensity={20} color="#ff5f2e" />
      <pointLight position={[3, -1, 3]} intensity={12} color="#2fd06f" />
      <VinylRecord playing={playing} />
      <ContactShadows position={[0, -1.35, 0]} opacity={0.55} scale={10} blur={2.6} />
      <Environment preset="city" />
    </Canvas>
  );
}

export function PalmHeroScene({ playing }: { playing: boolean }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center text-7xl">
        🌴
      </div>
    );
  }

  return (
    <Canvas
      camera={{ position: [0, 0.6, 7.5], fov: 40 }}
      dpr={[1, 2]}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            setFailed(true);
          },
          { once: true },
        );
      }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 8, 4]} intensity={1.4} color="#fff3d6" />
      <pointLight position={[-5, 2, 2]} intensity={16} color="#ff5f2e" />
      <pointLight position={[5, -2, -2]} intensity={10} color="#2fd06f" />
      <FloatingIsland playing={playing} />
      <ContactShadows position={[0, -2.6, 0]} opacity={0.4} scale={12} blur={2.8} />
      <Environment preset="sunset" />
    </Canvas>
  );
}
