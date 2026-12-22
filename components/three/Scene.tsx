"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

// three.js throws if it can't start, which would take the whole page down with it.
function supportsWebGL() {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return gl !== null;
}

// One fixed, transparent WebGL canvas renders every <View> on the page (scissored to
// each View's DOM rect), avoiding the browser's per-page WebGL context limit.
export default function Scene() {
  const [supported] = useState(supportsWebGL);
  if (!supported) return null;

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
