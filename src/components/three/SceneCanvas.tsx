"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, type ReactNode } from "react";

/**
 * Shared client-side WebGL canvas host. Every 3D scene in the app renders
 * through this so camera, lighting defaults, device-pixel clamping and the
 * Suspense boundary stay consistent. Imported only via `next/dynamic` with
 * `ssr: false` (see Scene3D), so three.js never runs on the server and never
 * ships in the static HTML.
 */
export function SceneCanvas({
  children,
  className = "",
  camera = { position: [0, 0, 6], fov: 45 },
}: {
  children: ReactNode;
  className?: string;
  camera?: { position: [number, number, number]; fov: number };
}) {
  return (
    <Canvas
      className={className}
      // Clamp DPR so high-density phones don't melt rendering a decorative scene.
      dpr={[1, 1.75]}
      camera={camera}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ width: "100%", height: "100%" }}
    >
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}
