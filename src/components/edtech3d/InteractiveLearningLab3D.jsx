import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { RotateCcw, Pause, Play, Box } from 'lucide-react';
import {
  createProceduralStudioEnv,
  detectWebGLCapabilities,
} from '../../utils/webglUtils.js';

const LAB_MODELS = [
  {
    id: 'bst',
    label: 'CS 201 · Binary Tree & Graph',
    caption: 'Interactive 3D node hierarchy showing balanced parent-child branching.',
  },
  {
    id: 'atom',
    label: 'Physics & Math · Orbital Model',
    caption: 'Multi-axis 3D orbital rings and central core geometry.',
  },
  {
    id: 'geometry',
    label: 'DES 110 · Spatial Prism & Knot',
    caption: 'Layered geometric prism wireframe enclosing a brushed golden torus knot.',
  },
];

function LabStudioEnv({ isSoftwareGl }) {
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
      <hemisphereLight args={['#ffffff', '#b8c4c2', 0.9]} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.55}
        color="#fff8ee"
        castShadow={!isSoftwareGl}
      />
      <directionalLight position={[-4, -2, -3]} intensity={0.7} color="#7bd1c7" />
    </>
  );
}

function BinaryTreeModel3D({ autoRotate }) {
  const groupRef = useRef(null);
  const nodes = useMemo(
    () => [
      { pos: [0, 1.05, 0], color: '#d97706', radius: 0.22 },
      { pos: [-0.9, 0.25, 0.3], color: '#2f6f68', radius: 0.17 },
      { pos: [0.9, 0.25, -0.3], color: '#2f6f68', radius: 0.17 },
      { pos: [-1.45, -0.6, 0.55], color: '#16263b', radius: 0.14 },
      { pos: [-0.45, -0.6, -0.15], color: '#16263b', radius: 0.14 },
      { pos: [0.45, -0.6, 0.2], color: '#16263b', radius: 0.14 },
      { pos: [1.45, -0.6, -0.55], color: '#16263b', radius: 0.14 },
    ],
    [],
  );

  const edges = useMemo(
    () => [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
    ],
    [],
  );

  const edgeTransforms = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return edges.map(([aIdx, bIdx]) => {
      const a = new THREE.Vector3(...nodes[aIdx].pos);
      const b = new THREE.Vector3(...nodes[bIdx].pos);
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      return {
        mid: [mid.x, mid.y, mid.z],
        len,
        quat,
      };
    });
  }, [edges, nodes]);

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node, idx) => (
        <mesh key={idx} position={node.pos}>
          <sphereGeometry args={[node.radius, 24, 24]} />
          <meshStandardMaterial color={node.color} roughness={0.28} metalness={0.42} />
        </mesh>
      ))}
      {edgeTransforms.map((edge, idx) => (
        <mesh key={idx} position={edge.mid} quaternion={edge.quat}>
          <cylinderGeometry args={[0.025, 0.025, edge.len, 10]} />
          <meshStandardMaterial color="#3f968d" roughness={0.35} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function OrbitalAtomModel3D({ autoRotate }) {
  const rootRef = useRef(null);
  const electronARef = useRef(null);
  const electronBRef = useRef(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (rootRef.current && autoRotate) {
      rootRef.current.rotation.y += delta * 0.35;
    }
    if (electronARef.current) {
      electronARef.current.position.set(Math.cos(t * 2.1) * 1.25, Math.sin(t * 2.1) * 0.45, Math.sin(t * 2.1) * 0.7);
    }
    if (electronBRef.current) {
      electronBRef.current.position.set(Math.sin(t * 1.7) * 0.9, Math.cos(t * 1.7) * 0.9, -Math.cos(t * 1.7) * 0.65);
    }
  });

  return (
    <group ref={rootRef}>
      <mesh>
        <sphereGeometry args={[0.32, 28, 28]} />
        <meshStandardMaterial color="#d97706" roughness={0.22} metalness={0.68} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.25, 0.024, 14, 72]} />
        <meshStandardMaterial color="#2f6f68" roughness={0.3} metalness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 3, -0.5, 0.3]}>
        <torusGeometry args={[1.25, 0.024, 14, 72]} />
        <meshStandardMaterial color="#16263b" roughness={0.3} metalness={0.55} />
      </mesh>
      <mesh rotation={[0.1, 0, Math.PI / 2]}>
        <torusGeometry args={[1.25, 0.02, 12, 72]} />
        <meshStandardMaterial color="#3f968d" roughness={0.3} metalness={0.55} />
      </mesh>
      <mesh ref={electronARef}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#2f6f68" emissive="#2f6f68" emissiveIntensity={0.4} />
      </mesh>
      <mesh ref={electronBRef}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#16263b" emissive="#2f6f68" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}

function SpatialGeometryModel3D({ autoRotate }) {
  const groupRef = useRef(null);
  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.42;
      groupRef.current.rotation.x += delta * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <torusKnotGeometry args={[0.58, 0.17, 96, 20]} />
        <meshStandardMaterial color="#d97706" roughness={0.22} metalness={0.76} />
      </mesh>
      <mesh>
        <boxGeometry args={[1.75, 1.75, 1.75]} />
        <meshBasicMaterial color="#2f6f68" wireframe transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
        <octahedronGeometry args={[1.45, 0]} />
        <meshBasicMaterial color="#16263b" wireframe transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

export default function InteractiveLearningLab3D({ initialModel = 'bst' }) {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const [activeModel, setActiveModel] = useState(initialModel);
  const [autoRotate, setAutoRotate] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const controlsRef = useRef(null);

  const currentInfo =
    LAB_MODELS.find((m) => m.id === activeModel) || LAB_MODELS[0];

  const handleResetView = () => {
    controlsRef.current?.reset();
  };

  return (
    <div className="sh3d-lab-stage">
      {!caps.hasWebGL || contextLost ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
          <Box size={36} style={{ color: 'var(--accent)' }} className="mb-2" />
          <h3 className="text-base mb-1">{currentInfo.label}</h3>
          <p className="text-xs max-w-md m-0" style={{ color: 'var(--muted)' }}>
            {currentInfo.caption} (Enable WebGL hardware acceleration to orbit the live 3D model.)
          </p>
        </div>
      ) : (
        <Canvas
          dpr={caps.dpr}
          camera={{ position: [0, 0.5, 4.1], fov: 42 }}
          gl={{
            antialias: !caps.isSoftwareGl,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            const canvas = gl.domElement;
            const onLost = (e) => {
              e.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => setContextLost(false);
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <LabStudioEnv isSoftwareGl={caps.isSoftwareGl} />
          {activeModel === 'bst' && (
            <BinaryTreeModel3D autoRotate={autoRotate && !caps.prefersReducedMotion} />
          )}
          {activeModel === 'atom' && (
            <OrbitalAtomModel3D autoRotate={autoRotate && !caps.prefersReducedMotion} />
          )}
          {activeModel === 'geometry' && (
            <SpatialGeometryModel3D autoRotate={autoRotate && !caps.prefersReducedMotion} />
          )}
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.08}
            enablePan={false}
            minDistance={2.4}
            maxDistance={6.5}
          />
        </Canvas>
      )}

      {/* Compact single bottom HUD bar (no backdrop-filter over WebGL) */}
      <div className="sh3d-lab-hud">
        <div className="flex flex-wrap items-center gap-1.5">
          {LAB_MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`edtech-filter-btn text-xs py-1 px-2.5 ${
                activeModel === m.id ? 'active' : ''
              }`}
              onClick={() => setActiveModel(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs hidden sm:inline" style={{ color: 'var(--muted)' }}>
            Drag to rotate · Scroll to zoom
          </span>
          <button
            type="button"
            className="btn btn-outline py-1 px-2 text-xs inline-flex items-center gap-1"
            onClick={() => setAutoRotate((r) => !r)}
            aria-label={autoRotate ? 'Pause rotation' : 'Resume rotation'}
          >
            {autoRotate ? <Pause size={12} /> : <Play size={12} />}
            {autoRotate ? 'Pause' : 'Spin'}
          </button>
          <button
            type="button"
            className="btn btn-outline py-1 px-2 text-xs inline-flex items-center gap-1"
            onClick={handleResetView}
            aria-label="Reset 3D camera"
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
