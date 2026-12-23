import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleBrainProps {
  activeIndex: number;
}

const DESKTOP_COUNT = 18000;
const MOBILE_COUNT = 5500;
const NODE_COUNT = 28;

function makeRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildField(count: number) {
  const rand = makeRandom(1337);
  const nodes: Array<[number, number, number]> = [];
  for (let n = 0; n < NODE_COUNT; n += 1) {
    const theta = rand() * Math.PI * 2;
    const u = rand() * 2 - 1;
    const s = Math.sqrt(1 - u * u);
    const radius = 2.2 + rand() * 2.5;
    nodes.push([
      s * Math.cos(theta) * radius,
      u * radius * 0.8,
      s * Math.sin(theta) * radius,
    ]);
  }

  const edgeValues: number[] = [];
  for (let a = 0; a < NODE_COUNT; a += 1) {
    const nearest = nodes
      .map((node, b) => ({
        b,
        distance:
          a === b
            ? Infinity
            : Math.hypot(
                node[0] - nodes[a][0],
                node[1] - nodes[a][1],
                node[2] - nodes[a][2],
              ),
      }))
      .sort((x, y) => x.distance - y.distance)
      .slice(0, 2);
    for (const { b } of nearest) {
      edgeValues.push(...nodes[a], ...nodes[b]);
    }
  }

  const brain = new Float32Array(count * 3);
  const scattered = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const base = i * 3;

    // Brain-like cloud: folded ellipsoid with a small stem.
    if (i % 14 === 0) {
      brain[base] = (rand() - 0.5) * 0.22;
      brain[base + 1] = -1.55 - rand() * 0.5;
      brain[base + 2] = (rand() - 0.5) * 0.22;
    } else {
      const theta = rand() * Math.PI * 2;
      const u = rand() * 2 - 1;
      const s = Math.sqrt(1 - u * u);
      const phi = Math.acos(u);
      const radius = 1.55 + (rand() - 0.5) * 0.12;
      const fold = Math.sin(theta * 5 + phi * 3) * 0.08;
      brain[base] = s * Math.cos(theta) * radius * 1.22 * (1 + fold);
      brain[base + 1] = u * radius * 0.92;
      brain[base + 2] = s * Math.sin(theta) * radius * 0.95 * (1 + fold);
    }

    // Scattered network: clusters around node centres.
    const node = nodes[i % NODE_COUNT];
    scattered[base] = node[0] + (rand() - 0.5) * 1.7;
    scattered[base + 1] = node[1] + (rand() - 0.5) * 1.7;
    scattered[base + 2] = node[2] + (rand() - 0.5) * 1.7;
  }

  return {
    brain,
    scattered,
    working: brain.slice(),
    edges: new Float32Array(edgeValues),
  };
}

function ParticleField({ activeIndex }: ParticleBrainProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const mixRef = useRef(0);
  const touchedRef = useRef(false);

  const count = useMemo(() => {
    const narrow =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 767px)').matches;
    return narrow ? MOBILE_COUNT : DESKTOP_COUNT;
  }, []);

  const field = useMemo(() => buildField(count), [count]);

  useFrame((state, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    group.rotation.y += dt * (0.12 + activeIndex * 0.05);
    group.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.08;

    const targetScale = activeIndex === 2 ? 0.82 : activeIndex === 1 ? 1.08 : 1;
    const scale = THREE.MathUtils.lerp(group.scale.x, targetScale, dt * 2);
    group.scale.setScalar(scale);

    const targetMix = activeIndex === 2 ? 1 : 0;
    mixRef.current = THREE.MathUtils.lerp(mixRef.current, targetMix, dt * 1.6);

    if (mixRef.current > 0.001 || touchedRef.current) {
      touchedRef.current = mixRef.current > 0.001;
      const attribute = pointsRef.current?.geometry.getAttribute('position') as
        | THREE.BufferAttribute
        | undefined;
      if (attribute) {
        const working = attribute.array as Float32Array;
        const { brain, scattered } = field;
        const mix = mixRef.current;
        for (let i = 0; i < working.length; i += 1) {
          working[i] = brain[i] + (scattered[i] - brain[i]) * mix;
        }
        attribute.needsUpdate = true;
      }
    }

    const lines = linesRef.current;
    if (lines) {
      const material = lines.material as THREE.LineBasicMaterial;
      material.opacity = mixRef.current * 0.55;
      lines.visible = mixRef.current > 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[field.working, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.028}
          color="#7FD4FF"
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <lineSegments ref={linesRef} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[field.edges, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color="#8FD8FF"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}

/**
 * Decorative particle brain. It rotates and zooms with the active Why
 * section and scatters into a network on the final section.
 * No text or controls live here.
 */
export default function ParticleBrain({ activeIndex }: ParticleBrainProps) {
  return (
    <div
      aria-hidden="true"
      data-visual="particle-brain"
      className="pointer-events-none absolute inset-0"
    >
      <Canvas
        camera={{ position: [0, 0, 5.8], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      >
        <ParticleField activeIndex={activeIndex} />
      </Canvas>
    </div>
  );
}
