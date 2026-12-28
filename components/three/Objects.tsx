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
