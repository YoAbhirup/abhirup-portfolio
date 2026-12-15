"use client";

import dynamic from "next/dynamic";

// three.js touches browser globals, so every 3D module is kept out of prerendering.
export const Scene = dynamic(() => import("./Scene"), { ssr: false });
export const HeroView = dynamic(() => import("./Objects").then((m) => m.HeroView), { ssr: false });
export const WorkView = dynamic(() => import("./Objects").then((m) => m.WorkView), { ssr: false });
export const SpinView = dynamic(() => import("./Objects").then((m) => m.SpinView), { ssr: false });
export type { SpinInput } from "./Objects";
