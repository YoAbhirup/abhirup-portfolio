"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

// One fixed, transparent WebGL canvas renders every <View> on the page (scissored to
// each View's DOM rect), avoiding the browser's per-page WebGL context limit.
export default function Scene() {
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}
      // Pixel ratio capped at 2: beyond that the extra fill cost isn't visible.
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      eventSource={document.body}
    >
      <View.Port />
    </Canvas>
  );
}
