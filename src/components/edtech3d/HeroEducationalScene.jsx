import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import {
  createBookPageTexture,
  createProceduralStudioEnv,
  detectWebGLCapabilities,
} from '../../utils/webglUtils.js';

function StudioLightingAndEnv({ isSoftwareGl }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const envTarget = createProceduralStudioEnv(gl);
    scene.environment = envTarget.texture;
    return () => {
      if (scene.environment === envTarget.texture) {
        scene.environment = null;
      }
      envTarget.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <hemisphereLight args={['#fffdf8', '#b8c4c2', 0.85]} />
      <directionalLight
        position={[5, 6, 5]}
        intensity={1.6}
        color="#fff6e6"
        castShadow={!isSoftwareGl}
      />
      <directionalLight position={[-5, 2, -4]} intensity={0.75} color="#8ad4cb" />
      <pointLight position={[2.2, -1.8, 3]} intensity={1.1} color="#d97706" distance={10} />
    </>
  );
}

function StudyBook3D({ position = [0.6, -0.35, 0.2] }) {
  const groupRef = useRef(null);
  const pageTexture = useMemo(() => createBookPageTexture(), []);

  useEffect(() => {
    return () => {
      pageTexture?.dispose();
    };
  }, [pageTexture]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = -0.35 + Math.sin(t * 0.65) * 0.14;
    groupRef.current.rotation.z = Math.cos(t * 0.5) * 0.04;
  });

  return (
    <Float speed={1.7} rotationIntensity={0.25} floatIntensity={0}>
      <group ref={groupRef} position={position} rotation={[0.32, -0.35, 0.08]} scale={0.92}>
        {/* Spine */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 1.38, 16]} />
          <meshStandardMaterial color="#16263b" roughness={0.42} metalness={0.18} />
        </mesh>

        {/* Left Cover & Page Block */}
        <group position={[-0.48, 0, 0]} rotation={[0, 0, -0.14]}>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[0.92, 0.05, 1.36]} />
            <meshStandardMaterial color="#16263b" roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0.02, 0.01, 0]}>
            <boxGeometry args={[0.85, 0.09, 1.26]} />
            <meshStandardMaterial
              color="#fbf8f1"
              map={pageTexture}
              roughness={0.75}
              metalness={0.02}
            />
          </mesh>
        </group>

        {/* Right Cover & Page Block */}
        <group position={[0.48, 0, 0]} rotation={[0, 0, 0.14]}>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[0.92, 0.05, 1.36]} />
            <meshStandardMaterial color="#16263b" roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[-0.02, 0.01, 0]}>
            <boxGeometry args={[0.85, 0.09, 1.26]} />
            <meshStandardMaterial
              color="#fbf8f1"
              map={pageTexture}
              roughness={0.75}
              metalness={0.02}
            />
          </mesh>
        </group>

        {/* Teal Bookmark Ribbon */}
        <mesh position={[0.14, 0.07, 0.42]} rotation={[0.25, 0, 0.08]}>
          <boxGeometry args={[0.07, 0.02, 0.85]} />
          <meshStandardMaterial color="#2f6f68" roughness={0.4} metalness={0.15} />
        </mesh>

        {/* Floating Pencil Accent */}
        <group position={[0.42, 0.34, 0.15]} rotation={[0.18, 0.4, -0.7]}>
          <mesh>
            <cylinderGeometry args={[0.032, 0.032, 0.95, 12]} />
            <meshStandardMaterial color="#d97706" roughness={0.35} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <coneGeometry args={[0.032, 0.14, 12]} />
            <meshStandardMaterial color="#eae3d3" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function GraduationCap3D({ position = [2.05, 0.85, -0.35] }) {
  const capRef = useRef(null);

  useFrame((state) => {
    if (!capRef.current) return;
    const t = state.clock.elapsedTime;
    capRef.current.rotation.y = 0.4 + t * 0.28;
    capRef.current.rotation.z = Math.sin(t * 0.8) * 0.08 - 0.12;
  });

  return (
    <Float speed={2.1} rotationIntensity={0.35} floatIntensity={0}>
      <group ref={capRef} position={position} scale={0.72}>
        {/* Fitted Skullcap */}
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.44, 0.48, 0.32, 24]} />
          <meshStandardMaterial color="#16263b" roughness={0.48} metalness={0.16} />
        </mesh>
        {/* Mortarboard Square */}
        <mesh position={[0, 0.06, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[1.15, 0.055, 1.15]} />
          <meshStandardMaterial color="#1e3450" roughness={0.38} metalness={0.22} />
        </mesh>
        {/* Gold Center Button */}
        <mesh position={[0, 0.105, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
          <meshStandardMaterial color="#d97706" roughness={0.22} metalness={0.82} />
        </mesh>
        {/* Tassel Cord & Drop */}
        <mesh position={[0.26, 0.105, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.015, 0.52, 8]} />
          <meshStandardMaterial color="#d97706" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0.52, -0.14, 0]}>
          <coneGeometry args={[0.06, 0.32, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.32} metalness={0.68} />
        </mesh>
      </group>
    </Float>
  );
}

function GlassOrbAndRings3D({ position = [-0.65, 0.78, -0.65], isSoftwareGl }) {
  const ringARef = useRef(null);
  const ringBRef = useRef(null);

  useFrame((state, delta) => {
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.55;
      ringARef.current.rotation.x += delta * 0.25;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.y -= delta * 0.65;
      ringBRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.7) * 0.5;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0}>
      <group position={position}>
        {/* 3D Glass Sphere with swiftshader-safe fallback */}
        <mesh>
          <sphereGeometry args={[0.42, 32, 32]} />
          {isSoftwareGl ? (
            <meshPhysicalMaterial
              color="#7ecfc5"
              roughness={0.12}
              metalness={0.1}
              clearcoat={1}
              transparent
              opacity={0.72}
            />
          ) : (
            <meshPhysicalMaterial
              color="#b5ebe4"
              roughness={0.08}
              metalness={0.05}
              transmission={0.85}
              thickness={0.7}
              ior={1.45}
              clearcoat={0.9}
              transparent
              opacity={0.9}
            />
          )}
        </mesh>

        {/* Inner Glowing Core */}
        <mesh>
          <icosahedronGeometry args={[0.17, 1]} />
          <meshStandardMaterial
            color="#2f6f68"
            emissive="#2f6f68"
            emissiveIntensity={0.45}
            roughness={0.25}
            metalness={0.6}
          />
        </mesh>

        {/* Orbital Math/Physics Rings */}
        <mesh ref={ringARef} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[0.68, 0.022, 14, 64]} />
          <meshStandardMaterial color="#2f6f68" roughness={0.28} metalness={0.65} />
        </mesh>
        <mesh ref={ringBRef} rotation={[-Math.PI / 4, 0.5, 0]}>
          <torusGeometry args={[0.82, 0.016, 12, 64]} />
          <meshStandardMaterial color="#d97706" roughness={0.25} metalness={0.78} />
        </mesh>
      </group>
    </Float>
  );
}

function GeometricPolyhedra3D({ position = [2.2, -1.05, -0.45] }) {
  const polyRef = useRef(null);
  useFrame((_, delta) => {
    if (!polyRef.current) return;
    polyRef.current.rotation.x += delta * 0.35;
    polyRef.current.rotation.y += delta * 0.45;
  });

  return (
    <Float speed={1.9} rotationIntensity={0.4} floatIntensity={0}>
      <group ref={polyRef} position={position}>
        <mesh>
          <octahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#2f6f68" roughness={0.22} metalness={0.55} />
        </mesh>
        <mesh scale={1.32}>
          <octahedronGeometry args={[0.34, 0]} />
          <meshBasicMaterial color="#16263b" wireframe transparent opacity={0.32} />
        </mesh>
      </group>
    </Float>
  );
}

function FloatingParticles3D({ count = 75 }) {
  const pointsRef = useRef(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (Math.random() - 0.5) * 8.5;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.04;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.1;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        color="#2f6f68"
        transparent
        opacity={0.58}
        sizeAttenuation
      />
    </points>
  );
}

function MouseRig({ pointerRef, children }) {
  const rigRef = useRef(null);

  useFrame((_, delta) => {
    if (!rigRef.current) return;
    const targetRy = (pointerRef.current.x || 0) * 0.14;
    rigRef.current.rotation.y = THREE.MathUtils.damp(
      rigRef.current.rotation.y,
      targetRy,
      4.5,
      delta,
    );
  });

  return <group ref={rigRef}>{children}</group>;
}

export default function HeroEducationalScene({ pointerRef }) {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const [contextLost, setContextLost] = useState(false);

  if (!caps.hasWebGL || caps.prefersReducedMotion || contextLost) {
    return (
      <div className="sh3d-hero-fallback-shapes" aria-hidden="true">
        <div
          className="sh3d-fallback-ring"
          style={{ width: 220, height: 220, top: '14%', right: '8%' }}
        />
        <div
          className="sh3d-fallback-ring"
          style={{ width: 140, height: 140, bottom: '12%', right: '20%' }}
        />
      </div>
    );
  }

  return (
    <Canvas
      dpr={caps.dpr}
      camera={{ position: [0.6, 0.2, 5.2], fov: 42 }}
      gl={{
        antialias: !caps.isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        const canvas = gl.domElement;
        const onLost = (e) => {
          e.preventDefault();
          setContextLost(true);
        };
        const onRestored = () => setContextLost(false);
        canvas.addEventListener('webglcontextlost', onLost, false);
        canvas.addEventListener('webglcontextrestored', onRestored, false);
      }}
      style={{ pointerEvents: 'none', width: '100%', height: '100%' }}
    >
      <StudioLightingAndEnv isSoftwareGl={caps.isSoftwareGl} />
      <MouseRig pointerRef={pointerRef}>
        <StudyBook3D position={[0.75, -0.35, 0.25]} />
        <GraduationCap3D position={[2.0, 0.85, -0.3]} />
        <GlassOrbAndRings3D
          position={[-0.45, 0.72, -0.65]}
          isSoftwareGl={caps.isSoftwareGl}
        />
        <GeometricPolyhedra3D position={[2.15, -0.95, -0.4]} />
        <FloatingParticles3D count={caps.isMobileDevice ? 36 : 75} />
      </MouseRig>
    </Canvas>
  );
}
