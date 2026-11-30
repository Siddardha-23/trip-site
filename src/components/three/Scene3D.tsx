"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import type { SceneType } from "@/components/three/scenes";

/**
 * Public 3D scene host used by every page. It lazy-loads the WebGL canvas on
 * the client only (`ssr: false`), so three.js never runs on the server and the
 * static HTML stays light. Until the canvas mounts — and permanently for anyone
 * who prefers reduced motion or whose browser lacks WebGL — a themed gradient
 * stands in, so no page is ever blank and the scene is purely additive.
 */

const LazyScene = dynamic(
  () =>
    import("@/components/three/SceneCanvas").then(async (mod) => {
      const { Scene } = await import("@/components/three/scenes");
      const { SceneCanvas } = mod;
      function Inner({ type, color }: { type: SceneType; color: string }) {
        return (
          <SceneCanvas>
            <Scene type={type} color={color} />
          </SceneCanvas>
        );
      }
      return Inner;
    }),
  { ssr: false },
);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

// Whether to render WebGL: false during SSR and the first client paint, then
// true once mounted if motion is welcome and the device supports it. Read via
// useSyncExternalStore so there's no setState-in-effect and the server snapshot
// is always the static fallback.
function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function useWebGLEnabled(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !prefersReducedMotion() && supportsWebGL(), // client snapshot
    () => false, // server snapshot: always the static fallback
  );
}

export function Scene3D({
  type,
  color = "#dd6b35",
  /** Tailwind height utility, e.g. "h-48". The gradient fallback fills this. */
  className = "h-48",
  /** A soft gradient shown behind/until the scene; matches the theme. */
  fallbackClassName = "bg-gradient-to-br from-ember-400/30 via-glow-300/20 to-rose-400/20",
}: {
  type: SceneType;
  color?: string;
  className?: string;
  fallbackClassName?: string;
}) {
  const enabled = useWebGLEnabled();

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl ${className} ${fallbackClassName}`}
      aria-hidden
    >
      {enabled ? (
        <div className="absolute inset-0">
          <LazyScene type={type} color={color} />
        </div>
      ) : null}
    </div>
  );
}
