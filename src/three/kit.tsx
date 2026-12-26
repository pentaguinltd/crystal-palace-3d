import { createContext, useContext, type ReactNode } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';
import { shade } from '../lib/geo';

export type V3 = [number, number, number];
export type Surf = { roughness: number; metalness: number };

/** When true, furniture pieces cast shadows. Provided by the scene for close-up views only. */
export const ShadowCtx = createContext(false);

export const C = {
  walnut: '#5f4130',
  walnutDark: '#3f2a1e',
  oak: '#b08961',
  oakLight: '#c9a47c',
  teak: '#9b6e43',
  linen: '#f1ebdf',
  cream: '#efe6d4',
  stone: '#e7e0d4',
  quartz: '#ece8df',
  charcoal: '#22272b',
  screen: '#13232c',
  chrome: '#c5ccd0',
  steel: '#9ba5aa',
  brass: '#b28e56',
  porcelain: '#f5f4f0',
  water: '#b6d7db',
  glass: '#c9e2e6',
  leaf: '#4f7c4e',
  leafDark: '#365e3b',
  leafLight: '#7fa063',
  soil: '#3d2e23',
  warm: '#ffd18a',
};

export const r3 = (deg: number): number => (deg * Math.PI) / 180;

export function darken(hex: string, n: number) {
  return shade(hex, -n);
}
export function lighten(hex: string, n: number) {
  return shade(hex, n);
}

/* ------------------------------------------------------------------ */
/* Shared geometries & material cache so hundreds of furniture pieces  */
/* reuse GPU buffers and materials.                                    */
/* ------------------------------------------------------------------ */
const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPHERE = new THREE.SphereGeometry(1, 14, 10);
const ICO = new THREE.IcosahedronGeometry(1, 1);
const CYL_CACHE = new Map<string, THREE.CylinderGeometry>();
function cylGeo(rTop: number, rBottom: number, h: number, seg: number, open: boolean) {
  const key = `${rTop.toFixed(3)}|${rBottom.toFixed(3)}|${h.toFixed(3)}|${seg}|${open ? 1 : 0}`;
  let g = CYL_CACHE.get(key);
  if (!g) {
    g = new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open);
    CYL_CACHE.set(key, g);
  }
  return g;
}
const RBOX_CACHE = new Map<string, RoundedBoxGeometry>();
function rboxGeo(w: number, h: number, d: number, radius: number) {
  const rr = Math.max(0.004, Math.min(radius, Math.min(w, h, d) / 2 - 0.003));
  const key = `${w.toFixed(2)}|${h.toFixed(2)}|${d.toFixed(2)}|${rr.toFixed(2)}`;
  let g = RBOX_CACHE.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 2, rr);
    RBOX_CACHE.set(key, g);
  }
  return g;
}

interface MatSpec {
  color: string;
  rough: number;
  metal: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  transparent?: boolean;
  side?: THREE.Side;
}
const MAT_CACHE = new Map<string, THREE.MeshStandardMaterial>();
function mat({ color, rough, metal, emissive, emissiveIntensity, opacity, transparent, side }: MatSpec) {
  const key = `${color}|${rough.toFixed(2)}|${metal.toFixed(2)}|${emissive ?? ''}|${(emissiveIntensity ?? 0).toFixed(2)}|${(opacity ?? 1).toFixed(2)}|${side ?? 0}`;
  let m = MAT_CACHE.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: rough,
      metalness: metal,
      emissive: emissive ?? '#000000',
      emissiveIntensity: emissive ? emissiveIntensity ?? 1 : 0,
      transparent: Boolean(transparent || (opacity !== undefined && opacity < 1)),
      opacity: opacity ?? 1,
      depthWrite: !(transparent || (opacity !== undefined && opacity < 1)),
      side: side ?? THREE.FrontSide,
    });
    MAT_CACHE.set(key, m);
  }
  return m;
}

function useCast(cast?: boolean) {
  const ctx = useContext(ShadowCtx);
  return cast ?? ctx;
}

interface BoxProps {
  pos?: V3;
  size: V3;
  color: string;
  rough?: number;
  metal?: number;
  rot?: V3;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  transparent?: boolean;
  cast?: boolean;
  receive?: boolean;
  children?: ReactNode;
}

export function B({ pos = [0, 0, 0], size, color, rough = 0.7, metal = 0, rot, emissive, emissiveIntensity, opacity, transparent, cast, receive = true }: BoxProps) {
  const doCast = useCast(cast);
  return (
    <mesh
      geometry={BOX}
      material={mat({ color, rough, metal, emissive, emissiveIntensity, opacity, transparent })}
      position={pos}
      rotation={rot}
      scale={[Math.max(size[0], 0.005), Math.max(size[1], 0.005), Math.max(size[2], 0.005)]}
      castShadow={doCast}
      receiveShadow={receive}
    />
  );
}

interface RoundProps {
  pos?: V3;
  size: V3;
  radius?: number;
  color: string;
  rough?: number;
  metal?: number;
  rot?: V3;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  transparent?: boolean;
  cast?: boolean;
}

export function R({ pos = [0, 0, 0], size, radius = 0.12, color, rough = 0.85, metal = 0, rot, emissive, emissiveIntensity, opacity, transparent, cast }: RoundProps) {
  const doCast = useCast(cast);
  return (
    <mesh
      geometry={rboxGeo(Math.max(size[0], 0.01), Math.max(size[1], 0.01), Math.max(size[2], 0.01), radius)}
      material={mat({ color, rough, metal, emissive, emissiveIntensity, opacity, transparent })}
      position={pos}
      rotation={rot}
      castShadow={doCast}
      receiveShadow
    />
  );
}

interface CylProps {
  pos?: V3;
  args: [number, number, number, number];
  color: string;
  rough?: number;
  metal?: number;
  rot?: V3;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  transparent?: boolean;
  cast?: boolean;
  open?: boolean;
}

export function Cy({ pos = [0, 0, 0], args, color, rough = 0.5, metal = 0, rot, emissive, emissiveIntensity, opacity, transparent, cast, open = false }: CylProps) {
  const doCast = useCast(cast);
  return (
    <mesh
      geometry={cylGeo(args[0], args[1], args[2], args[3], open)}
      material={mat({ color, rough, metal, emissive, emissiveIntensity, opacity, transparent, side: open ? THREE.DoubleSide : THREE.FrontSide })}
      position={pos}
      rotation={rot}
      castShadow={doCast}
      receiveShadow
    />
  );
}

interface SphereProps {
  pos?: V3;
  radius: number;
  scale?: V3;
  color: string;
  rough?: number;
  metal?: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  transparent?: boolean;
  cast?: boolean;
}

export function Sp({ pos = [0, 0, 0], radius, scale, color, rough = 0.75, metal = 0, emissive, emissiveIntensity, opacity, transparent, cast }: SphereProps) {
  const doCast = useCast(cast);
  const s = scale ?? [radius, radius, radius];
  return (
    <mesh
      geometry={SPHERE}
      material={mat({ color, rough, metal, emissive, emissiveIntensity, opacity, transparent })}
      position={pos}
      scale={s}
      castShadow={doCast}
      receiveShadow
    />
  );
}

/** A small cylindrical lamp shade that glows when lamps are switched on. */
export function LampShade({ pos, rTop, rBottom, h, lampsOn, color = '#f4e6c9', rot }: { pos: V3; rTop: number; rBottom: number; h: number; lampsOn: boolean; color?: string; rot?: V3 }) {
  return (
    <>
      <Cy pos={pos} args={[rTop, rBottom, h, 20]} color={color} rough={0.85} open emissive={lampsOn ? '#ffd28a' : undefined} emissiveIntensity={lampsOn ? 1.35 : 0} rot={rot} cast={false} />
      {lampsOn && <Sp pos={[pos[0], pos[1] - h * 0.15, pos[2]]} radius={Math.min(rTop, rBottom) * 0.52} color="#ffe1ad" emissive="#ffc875" emissiveIntensity={2.4} cast={false} />}
    </>
  );
}

const LEAF_COLS = [C.leafLight, C.leaf, C.leafDark];

export function LeafCluster({ x = 0, y = 0, z = 0, spread = 0.5, count = 7, size = 0.42, seed = 1 }: { x?: number; y?: number; z?: number; spread?: number; count?: number; size?: number; seed?: number }) {
  const doCast = useCast();
  const leaves: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i * 2.399 + seed * 0.7) % (Math.PI * 2);
    const rad = ((i + 0.5) / count) ** 0.6 * spread;
    const px = x + Math.cos(a) * rad;
    const pz = z + Math.sin(a) * rad * 0.8;
    const py = y + Math.sin(i * 1.7 + seed) * spread * 0.55 + 0.1;
    const s = size * (0.72 + ((i * 37 + seed * 11) % 10) / 22);
    const col = LEAF_COLS[i % 3];
    leaves.push(
      <mesh
        key={i}
        geometry={ICO}
        material={mat({ color: col, rough: 0.86, metal: 0, side: THREE.DoubleSide })}
        position={[px, py, pz]}
        rotation={[i * 0.7, a, i * 0.4]}
        scale={[s, s * 0.72, s]}
        castShadow={doCast}
      />,
    );
  }
  return <>{leaves}</>;
}
