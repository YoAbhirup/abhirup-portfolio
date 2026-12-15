"use client";

import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import { ParticleMorph } from "@/src/components/ParticleMorph";

const ACCENT = "#ff5a3c";
const STEEL = "#c9ccd4";

function Lights() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <pointLight position={[-4, -2, 3]} intensity={30} color={ACCENT} />
      <pointLight position={[3, -3, -4]} intensity={18} color="#5fd4ff" />
    </>
  );
}

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

/* ---------------------------------- Hero ---------------------------------- */

export function HeroView({
  lines,
  progress,
  burst,
  brightness,
  className,
}: {
  lines: readonly string[];
  progress: RefObject<number>;
  burst?: RefObject<number>;
  brightness?: RefObject<number>;
  className?: string;
}) {
  return (
    <View className={className}>
      {/* Particle shapes span ~250–325 world units, so the camera sits far back. */}
      <PerspectiveCamera makeDefault position={[0, 0, 500]} fov={40} near={1} far={2000} />
      <ParticleMorph
        lines={lines}
        font="var(--font-geist-sans)"
        progress={progress}
        burst={burst}
        brightness={brightness}
      />
    </View>
  );
}

/* ---------------------------------- Work ---------------------------------- */

type GeometryKind =
  | "torusKnot"
  | "icosahedron"
  | "box"
  | "octahedron"
  | "torus"
  | "dodecahedron"
  | "cone"
  | "sphere"
  | "cylinder"
  | "tetrahedron"
  | "capsule"
  | "knot35";

const WORK_PAIRS: [GeometryKind, GeometryKind][] = [
  ["torusKnot", "icosahedron"],
  ["box", "octahedron"],
  ["torus", "dodecahedron"],
  ["cone", "sphere"],
  ["cylinder", "tetrahedron"],
  ["capsule", "knot35"],
];

function Geometry({ kind }: { kind: GeometryKind }) {
  switch (kind) {
    case "torusKnot":
      return <torusKnotGeometry args={[0.7, 0.24, 160, 24]} />;
    case "knot35":
      return <torusKnotGeometry args={[0.7, 0.16, 200, 20, 3, 5]} />;
    case "icosahedron":
      return <icosahedronGeometry args={[1.05, 0]} />;
    case "box":
      return <boxGeometry args={[1.3, 1.3, 1.3]} />;
    case "octahedron":
      return <octahedronGeometry args={[1.15, 0]} />;
    case "torus":
      return <torusGeometry args={[0.8, 0.32, 32, 96]} />;
    case "dodecahedron":
      return <dodecahedronGeometry args={[1.05, 0]} />;
    case "cone":
      return <coneGeometry args={[0.9, 1.6, 48]} />;
    case "sphere":
      return <sphereGeometry args={[1, 48, 48]} />;
    case "cylinder":
      return <cylinderGeometry args={[0.7, 0.7, 1.5, 48]} />;
    case "tetrahedron":
      return <tetrahedronGeometry args={[1.25, 0]} />;
    case "capsule":
      return <capsuleGeometry args={[0.55, 0.9, 12, 32]} />;
  }
}

function WorkObject({ index, hovered }: { index: number; hovered: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const [base, alt] = WORK_PAIRS[index % WORK_PAIRS.length];

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    m.rotation.y += dt * (hovered ? 1.4 : 0.4);
    m.rotation.x = damp(m.rotation.x, hovered ? 0.5 : 0.25, 6, dt);
    const s = damp(m.scale.x, hovered ? 1.12 : 1, 8, dt);
    m.scale.setScalar(s);
  });

  return (
    <mesh ref={mesh}>
      <Geometry kind={hovered ? alt : base} />
      {hovered ? (
        <meshStandardMaterial color={ACCENT} metalness={0.5} roughness={0.2} flatShading />
      ) : (
        <meshStandardMaterial color={STEEL} metalness={0.85} roughness={0.3} />
      )}
    </mesh>
  );
}

export function WorkView({
  index,
  hovered,
  className,
}: {
  index: number;
  hovered: boolean;
  className?: string;
}) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 4.4]} fov={40} />
      <Lights />
      <WorkObject index={index} hovered={hovered} />
    </View>
  );
}

/* ---------------------------------- Spin ---------------------------------- */

export type SpinInput = { dragging: boolean; offset: number; velocity: number };

function SpinObject({ input }: { input: RefObject<SpinInput> }) {
  const group = useRef<THREE.Group>(null);
  const motion = useRef({ rotation: 0, velocity: 0.35, start: 0, wasDragging: false });

  useFrame((_, dt) => {
    const m = motion.current;
    const { dragging, offset, velocity } = input.current;
    if (dragging) {
      if (!m.wasDragging) m.start = m.rotation;
      m.rotation = m.start + offset;
      m.velocity = velocity;
    } else {
      m.velocity = damp(m.velocity, 0.35, 1.5, dt);
      m.rotation += m.velocity * dt;
    }
    m.wasDragging = dragging;
    if (group.current) group.current.rotation.y = m.rotation;
  });

  return (
    <group ref={group} rotation={[0.25, 0, 0]}>
      <mesh>
        <torusKnotGeometry args={[0.85, 0.28, 220, 32, 2, 3]} />
        <meshStandardMaterial color={ACCENT} metalness={0.7} roughness={0.2} />
      </mesh>
      <mesh scale={1.6}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color={STEEL} wireframe transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

export function SpinView({ input, className }: { input: RefObject<SpinInput>; className?: string }) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 5.2]} fov={40} />
      <Lights />
      <SpinObject input={input} />
    </View>
  );
}
