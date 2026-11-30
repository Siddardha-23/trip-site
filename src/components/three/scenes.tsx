"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Decorative 3D scenes shared across the app. All geometry is low-poly and
 * primitive so a phone GPU can spin it cheaply; these are ambient background
 * visuals, not interactive models. A scene takes a single accent color (the
 * page/day theme) so each surface feels part of the same world.
 */

type Vec3 = [number, number, number];

function toColor(hex: string): THREE.Color {
  return new THREE.Color(hex);
}

/** Soft, warm three-point-ish lighting reused by every scene. */
function Lights() {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <directionalLight position={[-5, -2, -3]} intensity={0.4} color="#ffd9a0" />
    </>
  );
}

/** Rotating wireframe globe with orbiting points — used for hero / Moments. */
function Globe({ color }: { color: string }) {
  const group = useRef<THREE.Group>(null);
  const c = toColor(color);

  const points = useMemo(() => {
    const arr: Vec3[] = [];
    const n = 28;
    for (let i = 0; i < n; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      arr.push([
        1.55 * Math.sin(phi) * Math.cos(theta),
        1.55 * Math.cos(phi),
        1.55 * Math.sin(phi) * Math.sin(theta),
      ]);
    }
    return arr;
  }, []);

  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.25;
  });

  return (
    <group ref={group} rotation={[0.4, 0, 0.1]}>
      <mesh>
        <sphereGeometry args={[1.5, 24, 24]} />
        <meshStandardMaterial
          color={c}
          wireframe
          transparent
          opacity={0.35}
          roughness={0.6}
        />
      </mesh>
      {points.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/** A 3D route ribbon with a travelling marker — used for the Map page. */
function Route({ color }: { color: string }) {
  const marker = useRef<THREE.Mesh>(null);
  const c = toColor(color);

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, -1.2, 0.2),
      new THREE.Vector3(-1.4, -0.2, -0.4),
      new THREE.Vector3(-0.2, -0.9, 0.3),
      new THREE.Vector3(0.9, 0.3, -0.3),
      new THREE.Vector3(1.8, 1.0, 0.2),
      new THREE.Vector3(2.6, 0.4, -0.2),
    ]);
  }, []);

  const tube = useMemo(
    () => new THREE.TubeGeometry(curve, 80, 0.05, 8, false),
    [curve],
  );

  const stops = useMemo(() => {
    return [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => curve.getPointAt(t));
  }, [curve]);

  useFrame((state) => {
    const t = (Math.sin(state.clock.elapsedTime * 0.35) + 1) / 2;
    if (marker.current) {
      const p = curve.getPointAt(t);
      marker.current.position.set(p.x, p.y, p.z);
    }
  });

  return (
    <group rotation={[0.2, -0.3, 0]}>
      <mesh geometry={tube}>
        <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25} />
      </mesh>
      {stops.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive={c} emissiveIntensity={0.3} />
        </mesh>
      ))}
      <mesh ref={marker}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

/** Floating tilted cards — generic depth motif for Group / Logistics. */
function Cards({ color }: { color: string }) {
  const group = useRef<THREE.Group>(null);
  const c = toColor(color);
  const cards = useMemo<{ pos: Vec3; rot: Vec3; scale: number }[]>(
    () => [
      { pos: [-1.6, 0.4, 0], rot: [0.2, 0.4, 0.05], scale: 1 },
      { pos: [0, -0.2, 0.6], rot: [-0.1, -0.2, -0.04], scale: 1.2 },
      { pos: [1.6, 0.5, -0.3], rot: [0.15, -0.5, 0.08], scale: 0.9 },
    ],
    [],
  );

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.08;
    }
  });

  return (
    <group ref={group}>
      {cards.map((card, i) => (
        <mesh key={i} position={card.pos} rotation={card.rot} scale={card.scale}>
          <boxGeometry args={[1.1, 1.5, 0.06]} />
          <meshStandardMaterial
            color={c}
            roughness={0.35}
            metalness={0.1}
            transparent
            opacity={0.92}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Floating coins — used for the Money page. */
function Coins({ color }: { color: string }) {
  const group = useRef<THREE.Group>(null);
  const c = toColor(color);
  const coins = useMemo<{ pos: Vec3; speed: number }[]>(
    () => [
      { pos: [-1.5, 0.2, 0], speed: 0.8 },
      { pos: [0, 0.6, 0.4], speed: 1.1 },
      { pos: [1.4, -0.1, -0.2], speed: 0.6 },
      { pos: [0.6, -0.8, 0.5], speed: 0.9 },
    ],
    [],
  );

  useFrame((_, dt) => {
    if (!group.current) return;
    group.current.children.forEach((child, i) => {
      child.rotation.y += dt * (coins[i]?.speed ?? 1);
    });
    group.current.rotation.z = Math.sin(Date.now() * 0.0003) * 0.1;
  });

  return (
    <group ref={group}>
      {coins.map((coin, i) => (
        <mesh key={i} position={coin.pos} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.08, 32]} />
          <meshStandardMaterial
            color={c}
            metalness={0.6}
            roughness={0.25}
            emissive={c}
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Floating photo planes — used for the Gallery. */
function Photos({ color }: { color: string }) {
  const group = useRef<THREE.Group>(null);
  const c = toColor(color);
  const frames = useMemo<{ pos: Vec3; rot: Vec3 }[]>(
    () => [
      { pos: [-1.8, 0.3, 0], rot: [0, 0.4, 0.05] },
      { pos: [-0.3, -0.4, 0.5], rot: [0, 0.1, -0.05] },
      { pos: [1.2, 0.5, -0.2], rot: [0, -0.3, 0.04] },
      { pos: [2.1, -0.3, 0.3], rot: [0, -0.6, -0.03] },
    ],
    [],
  );

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.25;
    }
  });

  return (
    <group ref={group}>
      {frames.map((f, i) => (
        <mesh key={i} position={f.pos} rotation={f.rot}>
          <boxGeometry args={[1.3, 0.95, 0.04]} />
          <meshStandardMaterial color={c} roughness={0.5} transparent opacity={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** Gentle animated terrain wave — used behind itinerary day heroes. */
function Terrain({ color }: { color: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  // Flat base grid positions, captured once; the frame loop reads these and
  // writes displaced Z onto the live geometry via the mesh ref (not a
  // render-captured object), so nothing from render is mutated after paint.
  const baseRef = useRef<Float32Array | null>(null);
  const c = toColor(color);

  useFrame((state) => {
    const geom = mesh.current?.geometry as THREE.PlaneGeometry | undefined;
    if (!geom) return;
    const pos = geom.attributes.position;
    if (!baseRef.current) {
      baseRef.current = Float32Array.from(pos.array);
    }
    const base = baseRef.current;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const z =
        Math.sin(x * 0.8 + t * 0.7) * 0.22 + Math.cos(y * 0.9 + t * 0.5) * 0.18;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <mesh ref={mesh} rotation={[-1.1, 0, 0]} position={[0, -0.6, 0]}>
      <planeGeometry args={[8, 5, 40, 26]} />
      <meshStandardMaterial color={c} wireframe transparent opacity={0.5} />
    </mesh>
  );
}

export type SceneType =
  | "globe"
  | "route"
  | "cards"
  | "coins"
  | "photos"
  | "terrain";

/** Dispatch to the right scene by type, with shared lighting. */
export function Scene({ type, color }: { type: SceneType; color: string }) {
  return (
    <>
      <Lights />
      {type === "globe" && <Globe color={color} />}
      {type === "route" && <Route color={color} />}
      {type === "cards" && <Cards color={color} />}
      {type === "coins" && <Coins color={color} />}
      {type === "photos" && <Photos color={color} />}
      {type === "terrain" && <Terrain color={color} />}
    </>
  );
}
