import { memo, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { DoorDef, Placement, Room, WindowDef } from '../types';
import { CATALOG_MAP } from '../data/catalog';
import { ORIGINAL_LAYOUTS } from '../data/layouts';
import { PLAN, ROOMS, ROOM_MAP, UNIT_META, clampToRoom, distToPoly, nearestRoom, pointInPoly, roomBounds, shade } from '../lib/geo';
import {
  BATH_COLORS, DOOR_COLORS, FRAME_COLORS, KITCHEN_COLORS, TIME_MOODS, type TimeMood,
} from '../lib/finishes';
import { useApp } from '../store';
import { useLiveStore } from '../liveStore';
import { C, Cy, ShadowCtx, r3, lighten } from './kit';
import { FurnitureModel } from './FurnitureModel';

const WALL_H = PLAN.ceilingH;
const ACCEPT_FURNITURE = new Set(Object.keys(ORIGINAL_LAYOUTS));

/* ------------------------------------------------------------------ */
/* Pre-computed floor geometry                                         */
/* ------------------------------------------------------------------ */
const FLOOR_GEO: Record<string, THREE.ShapeGeometry> = {};
const FLOOR_LINE: Record<string, THREE.BufferGeometry> = {};
for (const r of ROOMS) {
  const shape = new THREE.Shape();
  r.poly.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
  shape.closePath();
  FLOOR_GEO[r.id] = new THREE.ShapeGeometry(shape);
  FLOOR_LINE[r.id] = new THREE.BufferGeometry().setFromPoints(r.poly.map(([x, z]) => new THREE.Vector3(x, 0.09, z)));
}

const FOG: Record<string, string> = { day: '#e7ebe3', evening: '#e5c5a6', night: '#16222f' };
const PAVING: Record<string, string> = { day: '#d5cdbf', evening: '#c9b6a2', night: '#343d46' };
const ROAD: Record<string, string> = { day: '#666b6d', evening: '#575250', night: '#1f262d' };
const ROOF_COL: Record<string, string> = { day: '#8b867d', evening: '#7f746c', night: '#2c333c' };

export interface BuildingProps {
  forceFurnished?: boolean;
  walkMode?: boolean;
  interactive?: boolean;
  pickRooms?: boolean;
  labels?: boolean;
  castFurniture?: boolean;
}

/* ------------------------------------------------------------------ */
/* Lighting & site                                                     */
/* ------------------------------------------------------------------ */
function Sun({ mood, intensity }: { mood: TimeMood; intensity: number }) {
  const ref = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(37, 0, 28);
    l.target.updateMatrixWorld();
  }, []);
  return (
    <directionalLight
      ref={ref}
      position={[37 + mood.sunPos[0], mood.sunPos[1], 28 + mood.sunPos[2]]}
      intensity={mood.sunIntensity * intensity}
      color={mood.sunColor}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-62}
      shadow-camera-right={62}
      shadow-camera-top={58}
      shadow-camera-bottom={-58}
      shadow-camera-near={10}
      shadow-camera-far={320}
      shadow-bias={-0.0004}
      shadow-normalBias={0.045}
    />
  );
}

function SceneLights({ mood, intensity, lampsOn, walkMode }: { mood: TimeMood; intensity: number; lampsOn: boolean; walkMode?: boolean }) {
  const warm = lampsOn || mood.key !== 'day';
  const glow = mood.key === 'night' ? 1.25 : mood.key === 'evening' ? 0.7 : 0.25;
  const spots: [number, number, number][] = [
    [36.5, 7.2, 22.5], [15.5, 6.8, 21.5], [36.0, 6.8, 32.0], [53.5, 6.8, 24.0], [68.0, 6.8, 52.0],
  ];
  return (
    <>
      <hemisphereLight args={[mood.hemiSky, mood.hemiGround, mood.hemiIntensity * intensity]} />
      <ambientLight intensity={mood.ambient * intensity} color={mood.hemiSky} />
      <Sun mood={mood} intensity={intensity} />
      <directionalLight position={[-48, 46, -36]} intensity={(mood.key === 'night' ? 0.18 : 0.42) * intensity} color={mood.hemiSky} />
      {warm && !walkMode && mood.key !== 'day' &&
        spots.map((p, i) => <pointLight key={i} position={p} intensity={95 * glow * intensity} distance={34} decay={1.7} color="#ffcf8f" />)}
      {mood.key === 'night' && spots.map((p, i) => <pointLight key={`n${i}`} position={[p[0], p[1], p[2]]} intensity={70 * intensity} distance={38} decay={1.6} color="#ffd49a" />)}
      <fog attach="fog" args={[FOG[mood.key], 170, 560]} />
    </>
  );
}

function Site({ mood }: { mood: TimeMood }) {
  const night = mood.key === 'night';
  const dashes = useMemo(() => {
    const out: number[] = [];
    for (let x = -36; x < 112; x += 7) out.push(x);
    return out;
  }, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[37, -0.1, 28]} receiveShadow>
        <circleGeometry args={[900, 64]} />
        <meshStandardMaterial color={mood.ground} roughness={1} metalness={0} />
      </mesh>
      {/* site plaza */}
      <mesh position={[37, -0.13, 27.6]} receiveShadow>
        <boxGeometry args={[82, 0.2, 67.4]} />
        <meshStandardMaterial color={PAVING[mood.key]} roughness={0.92} />
      </mesh>
      {/* footpath */}
      <mesh position={[37, -0.08, 57.6]} receiveShadow>
        <boxGeometry args={[170, 0.12, 1.9]} />
        <meshStandardMaterial color={lighten(PAVING[mood.key], night ? 0.08 : 0.12)} roughness={0.9} />
      </mesh>
      {/* proposed 20 ft wide road (from the plan label) */}
      <mesh position={[37, -0.07, 68.75]} receiveShadow>
        <boxGeometry args={[170, 0.08, 20]} />
        <meshStandardMaterial color={ROAD[mood.key]} roughness={0.95} />
      </mesh>
      {[58.7, 78.8].map((z) => (
        <mesh key={z} position={[37, -0.04, z]} receiveShadow>
          <boxGeometry args={[170, 0.12, 0.45]} />
          <meshStandardMaterial color={lighten(PAVING[mood.key], night ? 0.05 : 0.16)} roughness={0.9} />
        </mesh>
      ))}
      {dashes.map((x) => (
        <mesh key={x} position={[x, -0.025, 68.75]} receiveShadow>
          <boxGeometry args={[3.0, 0.02, 0.22]} />
          <meshStandardMaterial color={night ? '#8b8468' : '#ece2c8'} roughness={0.8} />
        </mesh>
      ))}
      {/* lawn planters flanking the plaza */}
      {[-16, 90].map((x) => (
        <group key={x}>
          <mesh position={[x, -0.02, 68.7]} receiveShadow>
            <boxGeometry args={[22, 0.16, 16]} />
            <meshStandardMaterial color={night ? '#1d2d2b' : '#93a283'} roughness={1} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[x - 6 + i * 6, 1.6, 68 + (i % 2) * 2]} castShadow={false}>
              <icosahedronGeometry args={[1.7, 1]} />
              <meshStandardMaterial color={night ? '#22352f' : i % 2 ? '#6d8a5f' : '#5d7c55'} roughness={0.95} flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Shell: floors / walls / windows / doors / rails                      */
/* ------------------------------------------------------------------ */
interface ShellCtx {
  focus: 'all' | 'unit' | 'room';
  unit: 'all' | 'A' | 'B' | 'C';
  selRoom: Room;
  selBBox: { x0: number; x1: number; z0: number; z1: number; cx: number; cz: number; w: number; d: number };
  unitRooms: Room[];
}

function rectHits(r: [number, number, number, number], b: { x0: number; x1: number; z0: number; z1: number }, pad = 0): boolean {
  return r[0] < b.x1 + pad && r[2] > b.x0 - pad && r[1] < b.z1 + pad && r[3] > b.z0 - pad;
}
function pointNearRooms(x: number, z: number, rooms: Room[], pad: number): boolean {
  for (const r of rooms) if (pointInPoly(x, z, r.poly) || distToPoly(x, z, r.poly) <= pad) return true;
  return false;
}

function wallVisible(w: { rect: [number, number, number, number]; kind: string; unit: string }, ctx: ShellCtx): boolean {
  const isStruct = w.kind === 'column' || w.kind === 'shaft';
  const cx = (w.rect[0] + w.rect[2]) / 2;
  const cz = (w.rect[1] + w.rect[3]) / 2;
  if (ctx.focus === 'all') return true;
  if (ctx.focus === 'unit') {
    if (w.unit === ctx.unit) return true;
    if (isStruct) return rectHits(w.rect, ctx.selBBox, 0) && false;
    if (w.unit === 'common') return pointNearRooms(cx, cz, ctx.unitRooms, 0.85);
    return false;
  }
  // room cutaway
  if (!rectHits(w.rect, ctx.selBBox, 1.15)) return false;
  if (isStruct) return true;
  if (w.unit !== ctx.selRoom.unit && w.unit !== 'common') return false;
  // hide the camera-facing (south) run of walls so the room opens up like a dollhouse
  if (w.rect[1] >= ctx.selBBox.z1 - 0.4) return false;
  return true;
}

function roomVisible(r: Room, ctx: ShellCtx, walkMode: boolean): boolean {
  if (walkMode || ctx.focus === 'all') return true;
  if (ctx.focus === 'unit') return r.unit === ctx.unit;
  return r.id === ctx.selRoom.id;
}

function windowVisible(w: WindowDef, ctx: ShellCtx, walkMode: boolean): boolean {
  if (walkMode || ctx.focus === 'all') return true;
  const cx = (w.rect[0] + w.rect[2]) / 2;
  const cz = (w.rect[1] + w.rect[3]) / 2;
  const room = ROOM_MAP[w.room] ?? nearestRoom(cx, cz);
  if (ctx.focus === 'unit') return room.unit === ctx.unit;
  if (room.id !== ctx.selRoom.id) {
    // also keep windows of the selected room's own walls (even if mislabeled)
    return rectHits(w.rect, ctx.selBBox, 0.25) && cz < ctx.selBBox.z1 - 0.3;
  }
  return true;
}

function doorVisible(d: DoorDef, ctx: ShellCtx, walkMode: boolean): boolean {
  if (walkMode || ctx.focus === 'all') return true;
  const cx = (d.rect[0] + d.rect[2]) / 2;
  const cz = (d.rect[1] + d.rect[3]) / 2;
  if (ctx.focus === 'unit') return pointNearRooms(d.hinge[0], d.hinge[1], ctx.unitRooms, 1.4) || pointNearRooms(cx, cz, ctx.unitRooms, 1.2);
  return pointNearRooms(d.hinge[0], d.hinge[1], [ctx.selRoom], 1.25) || pointNearRooms(cx, cz, [ctx.selRoom], 1.0);
}

function railVisible(rail: [number, number, number, number], ctx: ShellCtx, walkMode: boolean): boolean {
  if (walkMode || ctx.focus === 'all') return true;
  const mx = (rail[0] + rail[2]) / 2, mz = (rail[1] + rail[3]) / 2;
  if (ctx.focus === 'unit') return pointNearRooms(mx, mz, ctx.unitRooms, 1.3);
  const b = ctx.selBBox;
  return Math.max(rail[0], rail[2]) >= b.x0 - 0.6 && Math.min(rail[0], rail[2]) <= b.x1 + 0.6 && Math.max(rail[1], rail[3]) >= b.z0 - 0.6 && Math.min(rail[1], rail[3]) <= b.z1 + 0.6;
}

function Floors({ ctx, walkMode, pickRooms }: { ctx: ShellCtx; walkMode: boolean; pickRooms: boolean }) {
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const accent = useApp((s) => s.custom.accentColor);
  const paletteKey = useApp((s) => `${s.custom.floorStyle}|${s.custom.bathFinish}`);
  const [floor, bath] = paletteKey.split('|');
  const floorCol = { oak: '#c69a6b', walnut: '#7a543b', marble: '#e7e2d9', terrazzo: '#d8cfc0', slate: '#636d72' }[floor as 'oak'] ?? '#c69a6b';
  const bathCol = { ivory: '#e8e2d6', jade: '#9db8a8', blush: '#dfbeb3', slate: '#6b7880' }[bath as 'ivory'] ?? '#e8e2d6';
  const selectRoom = useApp((s) => s.selectRoom);
  const selectPlacement = useApp((s) => s.selectPlacement);
  const clickable = !walkMode && pickRooms;

  const colorFor = (r: Room) => {
    if (r.type === 'balcony') return '#a9845e';
    if (r.type === 'bath') return bathCol;
    if (r.type === 'kitchen') return floor === 'oak' || floor === 'walnut' ? '#d9d3c8' : floorCol;
    if (r.type === 'circulation' || r.type === 'core') return floor === 'marble' ? floorCol : '#d9d2c5';
    return floorCol;
  };

  return (
    <group>
      {ROOMS.map((r) => {
        if (!roomVisible(r, ctx, walkMode)) return null;
        const col = colorFor(r);
        const rough = r.type === 'bath' || r.type === 'kitchen' ? 0.32 : floor === 'marble' ? 0.28 : r.type === 'balcony' ? 0.78 : 0.62;
        const isSel = !walkMode && ctx.focus !== 'all' ? ctx.selRoom.id === r.id : !walkMode && r.id === selectedRoomId;
        return (
          <group key={r.id}>
            <mesh
              geometry={FLOOR_GEO[r.id]}
              rotation-x={-Math.PI / 2}
              position-y={0.02}
              receiveShadow
              onClick={clickable ? (e) => { e.stopPropagation(); selectRoom(r.id); selectPlacement(null); } : undefined}
            >
              <meshStandardMaterial color={col} roughness={rough} metalness={0.02} />
            </mesh>
            {/* balcony timber board lines */}
            {r.type === 'balcony' && (
              <mesh geometry={FLOOR_LINE[r.id]} position-y={0.02}>
                <lineBasicMaterial color={shade('#a9845e', -0.28)} />
              </mesh>
            )}
            {isSel && ctx.focus !== 'unit' && (
              <>
                <mesh geometry={FLOOR_GEO[r.id]} rotation-x={-Math.PI / 2} position-y={0.06} raycast={() => null}>
                  <meshBasicMaterial color={accent} transparent opacity={0.1} depthWrite={false} />
                </mesh>
                <lineLoop geometry={FLOOR_LINE[r.id]} raycast={() => null}>
                  <lineBasicMaterial color={accent} transparent opacity={0.95} />
                </lineLoop>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}

function Walls({ ctx, walkMode, wallColor, capped, accent, structureOnly }: { ctx: ShellCtx; walkMode: boolean; wallColor: string; capped: boolean; accent: string; structureOnly?: boolean }) {
  const walls = PLAN.walls;
  const extCol = shade(wallColor, -0.08);
  const capCol = '#3f3832';
  const list = useMemo(
    () => walls.filter((w) => wallVisible(w, ctx) && (!structureOnly || w.kind === 'column' || w.kind === 'shaft')),
    [ctx, structureOnly],
  );
  return (
    <group>
      {list.map((w, i) => {
        const [x0, z0, x1, z1] = w.rect;
        const ww = Math.max(0.02, x1 - x0), dd = Math.max(0.02, z1 - z0);
        const isCol = w.kind === 'column';
        const isShaft = w.kind === 'shaft';
        const col = isCol ? '#c2bbad' : isShaft ? '#9f9a90' : w.kind === 'ext' ? extCol : wallColor;
        const rough = isCol || isShaft ? 0.82 : 0.9;
        const h = w.h ?? WALL_H;
        return (
          <group key={i}>
            <mesh position={[x0 + ww / 2, h / 2, z0 + dd / 2]} castShadow receiveShadow>
              <boxGeometry args={[ww, h, dd]} />
              <meshStandardMaterial color={col} roughness={rough} metalness={0.01} />
            </mesh>
            {capped && !isCol && !isShaft && (
              <mesh position={[x0 + ww / 2, h + 0.02, z0 + dd / 2]} raycast={() => null}>
                <boxGeometry args={[ww + 0.015, 0.09, dd + 0.015]} />
                <meshStandardMaterial color={capCol} roughness={0.7} />
              </mesh>
            )}
            {isShaft && capped && (
              <mesh position={[x0 + ww / 2, h + 0.03, z0 + dd / 2]} raycast={() => null}>
                <boxGeometry args={[ww + 0.05, 0.14, dd + 0.05]} />
                <meshStandardMaterial color={accent} roughness={0.6} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function WindowPiece({ win, wallColor, frameCol, accent, mood, glass }: { win: WindowDef; wallColor: string; frameCol: string; accent: string; mood: TimeMood; glass: 'glass' | 'warm' | 'smoked' }) {
  const [x0, z0, x1, z1] = win.rect;
  const ww = x1 - x0, dd = z1 - z0;
  const len = win.plane === 'H' ? ww : dd;
  const thick = win.plane === 'H' ? dd : ww;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const sill = Math.max(0, Math.min(win.sill, 6.4));
  const head = Math.max(sill + 1.2, Math.min(win.head, 9.72));
  const rotY = win.plane === 'H' ? 0 : Math.PI / 2;
  const fz = Math.max(0.14, thick * 0.56);
  const ajar = head - sill;
  const nightGlow = mood.key === 'night' ? 1 : mood.key === 'evening' ? 0.72 : 1;
  const glassCol = glass === 'smoked' ? '#8f9c9c' : glass === 'warm' ? '#ffe1b0' : '#bedee4';
  const glassOpacity = glass === 'glass' ? (mood.key === 'night' ? 0.36 : 0.26) : mood.glassOpacity;
  const glassEmissive = glass === 'glass' ? (mood.key === 'night' ? '#ffb45a' : mood.key === 'evening' ? '#ffb35e' : '#000000') : '#ffc071';
  const glassEmissiveI = glass === 'glass' ? mood.glassEmissiveIntensity * 0.85 : (glass === 'warm' ? 0.85 : 0.35) * nightGlow;
  let mullions: number[] = [];
  if (win.type === 'patio') {
    const n = len > 7.6 ? 4 : len > 4.4 ? 3 : 2;
    mullions = Array.from({ length: n - 1 }, (_, i) => -len / 2 + (len * (i + 1)) / n);
  } else if (win.type === 'lobby') {
    const n = Math.max(2, Math.round(len / 2.2));
    mullions = Array.from({ length: n - 1 }, (_, i) => -len / 2 + (len * (i + 1)) / n);
  } else if (win.type === 'high') {
    mullions = [0];
  } else {
    mullions = len > 5.2 ? [-len / 6, len / 6] : [0];
  }
  return (
    <group position={[cx, 0, cz]} rotation={[0, rotY, 0]}>
      {sill > 0.03 && (
        <mesh position={[0, sill / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[len, sill, thick]} />
          <meshStandardMaterial color={wallColor} roughness={0.9} />
        </mesh>
      )}
      <mesh position={[0, (head + WALL_H) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[len, WALL_H - head, thick]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>
      {/* frame */}
      <group>
        <mesh position={[0, sill + 0.075, 0]} castShadow>
          <boxGeometry args={[len, 0.15, fz]} />
          <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, head - 0.075, 0]} castShadow>
          <boxGeometry args={[len, 0.15, fz]} />
          <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.35} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (len / 2 - 0.075), (sill + head) / 2, 0]} castShadow>
            <boxGeometry args={[0.15, ajar, fz]} />
            <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.35} />
          </mesh>
        ))}
        {mullions.map((mx, i) => (
          <mesh key={i} position={[mx, (sill + head) / 2, 0]}>
            <boxGeometry args={[win.type === 'patio' ? 0.12 : 0.085, ajar - 0.28, fz * 0.82]} />
            <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.35} />
          </mesh>
        ))}
        {win.type === 'std' && (
          <mesh position={[0, sill + ajar * 0.74, 0]}>
            <boxGeometry args={[len - 0.3, 0.08, fz * 0.82]} />
            <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.35} />
          </mesh>
        )}
        {win.type === 'patio' && (
          <mesh position={[0, head - 0.52, 0.02]}>
            <boxGeometry args={[len - 0.2, 0.09, fz * 0.9]} />
            <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.35} />
          </mesh>
        )}
      </group>
      {/* glazing */}
      <mesh position={[0, (sill + head) / 2, 0]} raycast={() => null}>
        <boxGeometry args={[Math.max(0.2, len - 0.26), Math.max(0.2, ajar - 0.26), 0.035]} />
        <meshStandardMaterial
          color={glassCol}
          roughness={0.06}
          metalness={glass === 'smoked' ? 0.55 : 0.2}
          transparent
          opacity={glassOpacity}
          emissive={glassEmissive}
          emissiveIntensity={glassEmissiveI}
          depthWrite={false}
        />
      </mesh>
      {/* slim interior sill board */}
      <mesh position={[0, sill + 0.03, thick / 2 + 0.06]} raycast={() => null}>
        <boxGeometry args={[len + 0.1, 0.07, 0.2]} />
        <meshStandardMaterial color={accent} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Windows({ ctx, walkMode, wallColor, frameCol, accent, mood }: { ctx: ShellCtx; walkMode: boolean; wallColor: string; frameCol: string; accent: string; mood: TimeMood }) {
  const list = useMemo(() => PLAN.windows.filter((w) => windowVisible(w, ctx, walkMode)), [ctx, walkMode]);
  return (
    <group>
      {list.map((w) => (
        <WindowPiece
          key={w.id}
          win={w}
          wallColor={w.type === 'lobby' ? '#cdd2d0' : wallColor}
          frameCol={w.type === 'lobby' ? '#2a2e31' : frameCol}
          accent={accent}
          mood={mood}
          glass={w.type === 'lobby' ? 'smoked' : w.room === 'stair' ? 'glass' : 'glass'}
        />
      ))}
    </group>
  );
}

function DoorPiece({ door, wallColor, leafCol, accent, frameCol }: { door: DoorDef; wallColor: string; leafCol: string; accent: string; frameCol: string }) {
  const [x0, z0, x1, z1] = door.rect;
  const horiz = door.horiz;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const span = horiz ? x1 - x0 : z1 - z0;
  const thick = horiz ? z1 - z0 : x1 - x0;
  const H = 6.95;
  const fz = Math.max(thick + 0.03, 0.16);
  const isEntry = door.kind === 'entry';
  const isPatio = door.kind === 'patio';
  const metal = isEntry ? '#2f3438' : frameCol;
  const leafTint = isEntry ? shade(leafCol, -0.18) : leafCol;
  const leafCol2 = isPatio ? '#3d464c' : leafTint;
  const leafLen = Math.min(door.len, span + 0.05);
  const leafH = H - 0.1;
  return (
    <group>
      {/* header + posts */}
      <group position={[cx, 0, cz]}>
        <mesh position={[0, (H + WALL_H) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[horiz ? span : fz, WALL_H - H, horiz ? fz : span]} />
          <meshStandardMaterial color={wallColor} roughness={0.9} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[horiz ? s * (span / 2 - 0.06) : 0, H / 2, horiz ? 0 : s * (span / 2 - 0.06)]} castShadow>
            <boxGeometry args={[horiz ? 0.12 : fz + 0.04, H, horiz ? fz + 0.04 : 0.12]} />
            <meshStandardMaterial color={metal} roughness={0.5} metalness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, H - 0.05, 0]}>
          <boxGeometry args={[horiz ? span : fz + 0.04, 0.1, horiz ? fz + 0.04 : span]} />
          <meshStandardMaterial color={metal} roughness={0.5} metalness={0.3} />
        </mesh>
      </group>
      {/* leaf */}
      <group position={[door.hinge[0], 0, door.hinge[1]]} rotation={[0, -r3(door.open), 0]}>
        {isPatio ? (
          <>
            <mesh position={[leafLen / 2, leafH / 2, 0]} castShadow>
              <boxGeometry args={[leafLen, 0.16, 0.12]} />
              <meshStandardMaterial color={leafCol2} roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[leafLen / 2, 0.14, 0]} castShadow>
              <boxGeometry args={[leafLen, 0.2, 0.12]} />
              <meshStandardMaterial color={leafCol2} roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[leafLen / 2, leafH / 2, 0]} raycast={() => null}>
              <boxGeometry args={[leafLen - 0.18, leafH - 0.4, 0.04]} />
              <meshStandardMaterial color="#bedee4" roughness={0.06} metalness={0.2} transparent opacity={0.3} depthWrite={false} />
            </mesh>
            <mesh position={[0.09, leafH / 2, 0]}>
              <boxGeometry args={[0.12, leafH, 0.12]} />
              <meshStandardMaterial color={leafCol2} roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[leafLen - 0.09, leafH / 2, 0]}>
              <boxGeometry args={[0.12, leafH, 0.12]} />
              <meshStandardMaterial color={leafCol2} roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[leafLen - 0.3, 3.2, 0.1]}>
              <boxGeometry args={[0.06, 0.9, 0.08]} />
              <meshStandardMaterial color="#c7a15f" roughness={0.3} metalness={0.8} />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[leafLen / 2, leafH / 2, 0]} castShadow>
              <boxGeometry args={[leafLen, leafH, 0.14]} />
              <meshStandardMaterial color={leafCol} roughness={0.55} metalness={0.05} />
            </mesh>
            {/* recessed panels both faces */}
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[leafLen / 2, leafH * 0.72, s * 0.075]}>
                  <boxGeometry args={[leafLen - 0.5, leafH * 0.36, 0.02]} />
                  <meshStandardMaterial color={shade(leafCol, -0.1)} roughness={0.62} />
                </mesh>
                <mesh position={[leafLen / 2, leafH * 0.3, s * 0.075]}>
                  <boxGeometry args={[leafLen - 0.5, leafH * 0.42, 0.02]} />
                  <meshStandardMaterial color={shade(leafCol, -0.1)} roughness={0.62} />
                </mesh>
              </group>
            ))}
            {/* lever handles */}
            {[-1, 1].map((s) => (
              <group key={s} position={[leafLen - 0.32, 3.15, s * 0.12]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.065, 0.065, 0.11, 12]} />
                  <meshStandardMaterial color={isEntry ? '#c9a461' : '#b28e56'} roughness={0.3} metalness={0.85} />
                </mesh>
                <mesh position={[-0.16, 0, s * 0.04]}>
                  <boxGeometry args={[0.36, 0.055, 0.06]} />
                  <meshStandardMaterial color={isEntry ? '#c9a461' : '#b28e56'} roughness={0.3} metalness={0.85} />
                </mesh>
              </group>
            ))}
            {isEntry && (
              <mesh position={[leafLen / 2, 3.85, 0.078]}>
                <boxGeometry args={[leafLen - 0.9, 1.05, 0.02]} />
                <meshStandardMaterial color={shade(leafCol, -0.35)} roughness={0.04} metalness={0.65} />
              </mesh>
            )}
          </>
        )}
      </group>
      {isEntry && <mesh position={[cx, 0.03, cz]} raycast={() => null}>
        <boxGeometry args={[horiz ? span + 0.2 : fz + 0.3, 0.06, horiz ? fz + 0.3 : span + 0.2]} />
        <meshStandardMaterial color={accent} roughness={0.6} />
      </mesh>}
    </group>
  );
}

function Doors({ ctx, walkMode, wallColor, leafCol, accent, frameCol }: { ctx: ShellCtx; walkMode: boolean; wallColor: string; leafCol: string; accent: string; frameCol: string }) {
  const list = useMemo(() => PLAN.doors.filter((d) => doorVisible(d, ctx, walkMode)), [ctx, walkMode]);
  return (
    <group>
      {list.map((d) => (
        <DoorPiece key={d.id} door={d} wallColor={d.kind === 'entry' ? shade(wallColor, 0.02) : wallColor} leafCol={d.kind === 'patio' ? '#343d42' : leafCol} accent={accent} frameCol={frameCol} />
      ))}
    </group>
  );
}

function Rails({ ctx, walkMode, frameCol, accent }: { ctx: ShellCtx; walkMode: boolean; frameCol: string; accent: string }) {
  const list = useMemo(() => PLAN.rails.filter((r) => railVisible(r, ctx, walkMode)), [ctx, walkMode]);
  return (
    <group>
      {list.map((r, i) => {
        const dx = r[2] - r[0], dz = r[3] - r[1];
        const len = Math.hypot(dx, dz);
        if (len < 0.2) return null;
        const mx = (r[0] + r[2]) / 2, mz = (r[1] + r[3]) / 2;
        const ang = -Math.atan2(dz, dx);
        const posts = Math.max(2, Math.round(len / 2.6) + 1);
        return (
          <group key={i} position={[mx, 0, mz]} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
              <boxGeometry args={[len, 0.26, 0.18]} />
              <meshStandardMaterial color={shade('#b8b0a3', -0.05)} roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.86, 0]} raycast={() => null}>
              <boxGeometry args={[len - 0.1, 2.82, 0.035]} />
              <meshStandardMaterial color="#bcd9dd" roughness={0.06} metalness={0.15} transparent opacity={0.2} depthWrite={false} />
            </mesh>
            {Array.from({ length: posts }).map((_, k) => (
              <mesh key={k} position={[-len / 2 + 0.05 + (k * (len - 0.1)) / (posts - 1), 1.88, 0]} castShadow>
                <boxGeometry args={[0.08, 3.3, 0.08]} />
                <meshStandardMaterial color={frameCol} roughness={0.45} metalness={0.4} />
              </mesh>
            ))}
            <mesh position={[0, 3.54, 0]} castShadow>
              <boxGeometry args={[len + 0.06, 0.09, 0.16]} />
              <meshStandardMaterial color={accent} roughness={0.42} metalness={0.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Roof                                                                */
/* ------------------------------------------------------------------ */
function Roof({ mood, accent }: { mood: TimeMood; accent: string }) {
  const slabs = PLAN.footprintRects;
  const perim = PLAN.perimeter;
  return (
    <group>
      {slabs.map((r, i) => {
        const w = r[2] - r[0], d = r[3] - r[1];
        return (
          <mesh key={i} position={[(r[0] + r[2]) / 2, 10.32 + i * 0.002, (r[1] + r[3]) / 2]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.1, 0.5, d + 0.1]} />
            <meshStandardMaterial color={ROOF_COL[mood.key]} roughness={0.92} />
          </mesh>
        );
      })}
      {/* parapet walls on the outer perimeter */}
      {perim.map((e, i) => {
        const dx = e[2] - e[0], dz = e[3] - e[1];
        const horiz = Math.abs(dx) > Math.abs(dz);
        const len = horiz ? Math.abs(dx) + 0.4 : Math.abs(dz) + 0.4;
        const mx = (e[0] + e[2]) / 2, mz = (e[1] + e[3]) / 2;
        return (
          <group key={i}>
            <mesh position={[mx, 10.95, mz]} castShadow receiveShadow>
              <boxGeometry args={[horiz ? len : 0.38, 1.34, horiz ? 0.38 : len]} />
              <meshStandardMaterial color="#d2c8b8" roughness={0.88} />
            </mesh>
            <mesh position={[mx, 11.66, mz]} castShadow>
              <boxGeometry args={[horiz ? len + 0.08 : 0.52, 0.1, horiz ? 0.52 : len + 0.08]} />
              <meshStandardMaterial color="#efe8da" roughness={0.72} />
            </mesh>
          </group>
        );
      })}
      {/* roof-top bulkheads / overruns (assumed) */}
      <group>
        <mesh position={[41.2, 11.5, 17.4]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 2.0, 4.0]} />
          <meshStandardMaterial color="#d3c9b8" roughness={0.86} />
        </mesh>
        <mesh position={[41.2, 12.55, 17.4]} castShadow>
          <boxGeometry args={[5.7, 0.12, 4.3]} />
          <meshStandardMaterial color="#eee7d9" roughness={0.7} />
        </mesh>
        <mesh position={[27.4, 11.25, 14.7]} castShadow receiveShadow>
          <boxGeometry args={[5.3, 1.5, 4.6]} />
          <meshStandardMaterial color="#c9bfae" roughness={0.88} />
        </mesh>
        <mesh position={[27.4, 12.05, 14.7]} castShadow>
          <boxGeometry args={[5.6, 0.12, 4.9]} />
          <meshStandardMaterial color="#eee7d9" roughness={0.7} />
        </mesh>
        {[[56, 21.5, 3.2, 2.4], [62.2, 35.0, 2.6, 2.0], [5, 42, 2.2, 3.2], [52, 49, 2.6, 2.2]].map(([x, z, w, d], i) => (
          <group key={i}>
            <mesh position={[x, 10.95, z]} castShadow>
              <boxGeometry args={[w, 0.78, d]} />
              <meshStandardMaterial color="#9aa0a2" roughness={0.6} metalness={0.35} />
            </mesh>
            <mesh position={[x, 11.36, z]}>
              <boxGeometry args={[w * 0.66, 0.06, d * 0.66]} />
              <meshStandardMaterial color="#565c60" roughness={0.6} metalness={0.3} />
            </mesh>
          </group>
        ))}
        {/* linear skylight strips */}
        {[[30, 44, 8, 1.3], [52, 20, 5.4, 1.2]].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 10.62, z]} rotation={[0, 0, 0]}>
            <boxGeometry args={[w, 0.12, d]} />
            <meshStandardMaterial color={mood.key === 'night' ? '#ffcd8a' : '#cfe2e2'} roughness={0.15} metalness={0.2} emissive={mood.key === 'night' ? '#ffbf6e' : '#000000'} emissiveIntensity={mood.key === 'night' ? 0.7 : 0} />
          </mesh>
        ))}
        <mesh position={[41.2, 12.66, 17.4]} castShadow>
          <boxGeometry args={[1.6, 0.12, 1.2]} />
          <meshStandardMaterial color="#8f9698" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[16, 10.63, 27]} raycast={() => null}>
          <boxGeometry args={[18, 0.04, 0.22]} />
          <meshStandardMaterial color={accent} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Ceilings                                                            */
/* ------------------------------------------------------------------ */
function Ceilings({ ctx, walkMode, color, accent }: { ctx: ShellCtx; walkMode: boolean; color: string; accent: string }) {
  const lampsOn = useApp((s) => s.custom.lampsOn || s.custom.timeOfDay !== 'day');
  const list = ROOMS.filter((r) => !r.outdoor && roomVisible(r, ctx, walkMode));
  return (
    <group>
      {list.map((r) => (
        <mesh key={r.id} geometry={FLOOR_GEO[r.id]} rotation-x={-Math.PI / 2} position-y={WALL_H} raycast={() => null}>
          <meshStandardMaterial color={color} roughness={0.94} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* recessed downlight discs */}
      {list.filter((r) => r.type === 'living' || r.type === 'circulation' || r.type === 'core').map((r) => {
        const b = roomBounds(r);
        const n = b.w * b.d > 170 ? 3 : 2;
        return Array.from({ length: n }).map((_, i) => {
          const x = b.x0 + (b.w * (i + 0.5)) / n;
          const z = b.z0 + b.d * 0.5;
          return (
            <mesh key={`${r.id}-${i}`} position={[x, WALL_H - 0.025, z]} rotation-x={Math.PI / 2} raycast={() => null}>
              <circleGeometry args={[0.34, 20]} />
              <meshStandardMaterial color="#fff6e6" emissive={lampsOn ? '#ffd084' : '#fff1d8'} emissiveIntensity={lampsOn ? 2.1 : 0.35} side={THREE.DoubleSide} />
            </mesh>
          );
        });
      })}
      {lampsOn && ctx.focus !== 'all' && (
        <mesh position={[ctx.selBBox.cx, WALL_H - 0.12, ctx.selBBox.cz]} raycast={() => null}>
          <circleGeometry args={[0.9, 24]} />
          <meshBasicMaterial color={accent} transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Common core                                                         */
/* ------------------------------------------------------------------ */
function Core({ ctx, walkMode, frameCol, accent, wallColor }: { ctx: ShellCtx; walkMode: boolean; frameCol: string; accent: string; wallColor: string }) {
  const showLift = walkMode || ctx.focus === 'all' || ctx.selRoom.id === 'lift' || ctx.selRoom.id === 'lobby' || ctx.selRoom.id === 'stair';
  const showStair = walkMode || ctx.focus === 'all' || ctx.selRoom.id === 'stair';
  if (!showLift && !showStair) return null;
  const ld = PLAN.liftDoor.rect;
  const lcx = (ld[0] + ld[2]) / 2, lcz = (ld[1] + ld[3]) / 2, lw = ld[2] - ld[0];
  const steel = '#b9c0c4';

  // staircase geometry numbers
  const stepRun = 0.45, rise = 0.325, steps = 15;
  const fA = { x0: 36.25, x1: 40.85, zStart: 20.95 };
  const fB = { x0: 41.7, x1: 46.3, zStart: 15.05 };
  const land = { x0: 36.25, x1: 46.3, z0: 13.78, z1: 15.08, y: steps * rise };
  const stairListA = Array.from({ length: steps }, (_, i) => i);
  const stairListB = Array.from({ length: steps }, (_, i) => i);

  return (
    <group>
      {showLift && (
        <group>
          {/* brushed steel double doors on lobby face */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[lcx + s * (lw / 4 - 0.01), 3.72, lcz + 0.16]} castShadow>
              <boxGeometry args={[lw / 2 - 0.07, 7.3, 0.09]} />
              <meshStandardMaterial color={steel} roughness={0.28} metalness={0.78} />
            </mesh>
          ))}
          <mesh position={[lcx, 3.72, lcz + 0.215]} raycast={() => null}>
            <boxGeometry args={[0.03, 7.2, 0.02]} />
            <meshStandardMaterial color="#4a5055" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[lcx, 7.5, lcz + 0.16]} castShadow>
            <boxGeometry args={[lw + 0.34, 0.24, 0.22]} />
            <meshStandardMaterial color="#3a3f43" roughness={0.45} metalness={0.5} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[lcx + s * (lw / 2 + 0.07), 3.72, lcz + 0.16]} castShadow>
              <boxGeometry args={[0.16, 7.4, 0.22]} />
              <meshStandardMaterial color="#3a3f43" roughness={0.45} metalness={0.5} />
            </mesh>
          ))}
          {/* floor indicator + call plate */}
          <mesh position={[lcx, 8.05, lcz + 0.24]} raycast={() => null}>
            <boxGeometry args={[1.25, 0.42, 0.05]} />
            <meshStandardMaterial color="#14181b" roughness={0.3} emissive="#ffb85c" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[lcx + lw / 2 + 0.62, 3.9, lcz + 0.2]} castShadow>
            <boxGeometry args={[0.34, 0.85, 0.06]} />
            <meshStandardMaterial color="#2a2e31" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[lcx + lw / 2 + 0.62, 4.06, lcz + 0.24]} raycast={() => null}>
            <boxGeometry args={[0.16, 0.16, 0.03]} />
            <meshStandardMaterial color="#ffd18a" emissive="#ffbe66" emissiveIntensity={1.3} />
          </mesh>
          <mesh position={[lcx + lw / 2 + 0.62, 3.74, lcz + 0.24]} raycast={() => null}>
            <boxGeometry args={[0.16, 0.16, 0.03]} />
            <meshStandardMaterial color="#ffd18a" emissive="#ffbe66" emissiveIntensity={1.3} />
          </mesh>
          {/* lift car interior back panel */}
          <mesh position={[lcx, 4.8, 11.98]} raycast={() => null}>
            <boxGeometry args={[4.9, 9.4, 0.08]} />
            <meshStandardMaterial color="#c7b287" roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[lcx, 4.4, 12.04]} raycast={() => null}>
            <boxGeometry args={[3.4, 0.08, 0.06]} />
            <meshStandardMaterial color={steel} roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      )}
      {showStair && (
        <group>
          {/* flight A – ascends north along the west side */}
          {stairListA.map((i) => {
            const top = (i + 1) * rise;
            const zc = fA.zStart - (i + 0.5) * stepRun;
            return (
              <group key={`a${i}`}>
                <mesh position={[(fA.x0 + fA.x1) / 2, top / 2, zc]} castShadow receiveShadow>
                  <boxGeometry args={[fA.x1 - fA.x0, top - 0.05, stepRun + 0.005]} />
                  <meshStandardMaterial color="#d3c9b9" roughness={0.88} />
                </mesh>
                <mesh position={[(fA.x0 + fA.x1) / 2, top - 0.02, zc + 0.02]} receiveShadow>
                  <boxGeometry args={[fA.x1 - fA.x0 + 0.06, 0.06, stepRun + 0.06]} />
                  <meshStandardMaterial color="#b98f66" roughness={0.55} />
                </mesh>
              </group>
            );
          })}
          {/* landing */}
          <mesh position={[(land.x0 + land.x1) / 2, land.y - 0.16, (land.z0 + land.z1) / 2]} castShadow receiveShadow>
            <boxGeometry args={[land.x1 - land.x0, 0.32, land.z1 - land.z0]} />
            <meshStandardMaterial color="#b98f66" roughness={0.55} />
          </mesh>
          {/* flight B – ascends south along the east side */}
          {stairListB.map((i) => {
            const top = land.y + (i + 1) * rise;
            const zc = fB.zStart + (i + 0.5) * stepRun;
            return (
              <group key={`b${i}`}>
                <mesh position={[(fB.x0 + fB.x1) / 2, top / 2, zc]} castShadow receiveShadow>
                  <boxGeometry args={[fB.x1 - fB.x0, top - 0.05, stepRun + 0.005]} />
                  <meshStandardMaterial color="#d3c9b9" roughness={0.88} />
                </mesh>
                <mesh position={[(fB.x0 + fB.x1) / 2, top - 0.02, zc + 0.02]} receiveShadow>
                  <boxGeometry args={[fB.x1 - fB.x0 + 0.06, 0.06, stepRun + 0.06]} />
                  <meshStandardMaterial color="#b98f66" roughness={0.55} />
                </mesh>
              </group>
            );
          })}
          {/* central open well edge / balustrade */}
          {[fA.x1 + 0.04, fB.x0 - 0.04].map((x, k) => (
            <group key={k}>
              {Array.from({ length: 8 }).map((_, i) => {
                const z = 15.4 + i * 0.72;
                const h = k === 0 ? Math.min(land.y - 0.2, (21.0 - z) / (21.0 - 14.3) * land.y) : Math.min(9.6, land.y + (z - 15.1) / (21.0 - 15.1) * (steps * rise));
                return (
                  <mesh key={i} position={[x, (k === 0 ? h : land.y) + 1.42, z]}>
                    <boxGeometry args={[0.06, 2.84, 0.06]} />
                    <meshStandardMaterial color="#31363a" roughness={0.45} metalness={0.45} />
                  </mesh>
                );
              })}
              {/* sloping handrail: flight A descending south / flight B ascending south */}
              {k === 0 ? (
                <mesh position={[x, land.y + 1.5 - ((21.0 - 14.4) / 2) * (land.y / (21.0 - 14.4)) * 0.55, (21.0 + 14.4) / 2]} rotation={[Math.atan2(land.y, 21.0 - 14.4), 0, 0]}>
                  <boxGeometry args={[0.08, 0.1, Math.hypot(land.y, 21.0 - 14.4)]} />
                  <meshStandardMaterial color={frameCol} roughness={0.4} metalness={0.5} />
                </mesh>
              ) : (
                <mesh position={[x, land.y + 1.5 + ((21.0 - 15.1) / 2) * ((steps * rise) / (21.0 - 15.1)) * 0.55, (21.0 + 15.1) / 2]} rotation={[-Math.atan2(steps * rise, 21.0 - 15.1), 0, 0]}>
                  <boxGeometry args={[0.08, 0.1, Math.hypot(steps * rise, 21.0 - 15.1)]} />
                  <meshStandardMaterial color={frameCol} roughness={0.4} metalness={0.5} />
                </mesh>
              )}
            </group>
          ))}
          {/* direction inlay on the landing */}
          <mesh position={[41.3, land.y + 0.012, 14.45]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.5, 0.5]} />
            <meshBasicMaterial color={accent} transparent opacity={0.8} />
          </mesh>
          {/* handrail on outer wall (flight A) */}
          <mesh position={[fA.x0 + 0.1, land.y / 2 + 2.0, 17.6]} rotation={[Math.atan2(land.y, 6.3), 0, 0]}>
            <boxGeometry args={[0.07, 0.08, Math.hypot(land.y, 6.3)]} />
            <meshStandardMaterial color={frameCol} roughness={0.4} metalness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Furniture                                                           */
/* ------------------------------------------------------------------ */
const FurnitureLayer = memo(function FurnitureLayer({ ctx, walkMode, forceFurnished, interactive, castFurniture }: {
  ctx: ShellCtx; walkMode: boolean; forceFurnished?: boolean; interactive: boolean; castFurniture: boolean;
}) {
  const placements = useApp((s) => s.placements);
  const emptyRooms = useApp((s) => s.emptyRooms);
  const selectedPlacementId = useApp((s) => s.selectedPlacementId);
  const lampsOn = useApp((s) => s.custom.lampsOn || s.custom.timeOfDay !== 'day');
  const kitchen = useApp((s) => s.custom.kitchenFinish);
  const bath = useApp((s) => s.custom.bathFinish);
  const accent = useApp((s) => s.custom.accentColor);

  const items = useMemo(() => {
    return placements.filter((p) => {
      const room = ROOM_MAP[p.roomId];
      const def = CATALOG_MAP[p.type];
      if (!room || !def) return false;
      if (!roomVisible(room, ctx, walkMode)) return false;
      const furnished = forceFurnished !== undefined ? forceFurnished : !emptyRooms.includes(p.roomId);
      if (!furnished && !def.builtin) return false;
      return true;
    });
  }, [placements, emptyRooms, ctx, walkMode, forceFurnished]);

  return (
    <ShadowCtx.Provider value={castFurniture}>
      {items.map((p) => {
        const def = CATALOG_MAP[p.type];
        let color = p.color;
        if (p.type.startsWith('kitchen') || p.type === 'tall-pantry') color = KITCHEN_COLORS[kitchen];
        else if (p.type === 'vanity' || p.type === 'vanity-small') color = BATH_COLORS[bath];
        return <PlacedItem key={p.id} p={p} color={color} def={def} interactive={interactive && !walkMode} selected={interactive && !walkMode && selectedPlacementId === p.id} lampsOn={lampsOn} accent={accent} />;
      })}
    </ShadowCtx.Provider>
  );
});

function PlacedItem({ p, color, def, interactive, selected, lampsOn, accent }: {
  p: Placement; color: string; def: (typeof CATALOG_MAP)[string]; interactive: boolean; selected: boolean; lampsOn: boolean; accent: string;
}) {
  const drag = useRef<{ offX: number; offZ: number; moved: boolean } | null>(null);
  const [hover, setHover] = useState(false);
  const room = ROOM_MAP[p.roomId];

  useEffect(() => {
    if (!hover || !interactive) return;
    document.body.style.cursor = 'grab';
    return () => { document.body.style.cursor = ''; };
  }, [hover, interactive]);

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive || e.button !== 0) return;
    e.stopPropagation();
    const st = useApp.getState();
    st.selectRoom(p.roomId);
    st.selectPlacement(p.id);
    const hit = new THREE.Vector3();
    const ok = e.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit);
    drag.current = { offX: p.x - (ok ? hit.x : p.x), offZ: p.z - (ok ? hit.z : p.z), moved: false };
    const t = e.target as unknown as { setPointerCapture?: (id: number) => void };
    t.setPointerCapture?.(e.pointerId);
    useLiveStore.getState().setDragging(true);
    document.body.style.cursor = 'grabbing';
  };

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current || !interactive) return;
    e.stopPropagation();
    const hit = new THREE.Vector3();
    if (!e.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit)) return;
    const nx = hit.x + drag.current.offX;
    const nz = hit.z + drag.current.offZ;
    const cur = useApp.getState().placements.find((q) => q.id === p.id);
    if (!cur) return;
    drag.current.moved = Math.abs(cur.x - nx) > 0.001 || Math.abs(cur.z - nz) > 0.001 || drag.current.moved;
    const [cx, cz] = clampToRoom(room, nx, nz, def.w, def.d, cur.rot, cur.scale);
    if (Math.abs(cx - cur.x) > 0.005 || Math.abs(cz - cur.z) > 0.005) useApp.getState().updatePlacement(p.id, { x: cx, z: cz });
  };

  const endDrag = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    const t = e.target as unknown as { releasePointerCapture?: (id: number) => void };
    try { t.releasePointerCapture?.(e.pointerId); } catch { /* ignore */ }
    drag.current = null;
    useLiveStore.getState().setDragging(false);
    document.body.style.cursor = '';
  };

  const { w, d, h } = def;
  const hitPad = 0.16;
  const hitD = Math.max(def.d, 0.6);
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, -r3(p.rot), 0]} scale={p.scale}>
      <FurnitureModel type={p.type} color={color} finish={p.finish} lampsOn={lampsOn} />
      {selected && (
        <group raycast={() => null}>
          <mesh position={[0, h / 2 + 0.05, 0]}>
            <boxGeometry args={[w + 0.22, h + 0.14, Math.max(d, 0.3) + 0.22]} />
            <meshBasicMaterial color={accent} wireframe transparent opacity={0.55} depthTest={false} />
          </mesh>
          <mesh position={[0, 0.075, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[w + 0.5, Math.max(d, 0.5) + 0.5]} />
            <meshBasicMaterial color={accent} transparent opacity={0.2} depthWrite={false} />
          </mesh>
        </group>
      )}
      {interactive && (
        <mesh
          position={[0, h / 2 + 0.02, 0]}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={endDrag}
          onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
          onPointerOut={() => setHover(false)}
        >
          <boxGeometry args={[w + hitPad, Math.max(h, 1.2) + 0.1, hitD + hitPad]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Floating labels                                                     */
/* ------------------------------------------------------------------ */
function Labels({ ctx, walkMode, interactive }: { ctx: ShellCtx; walkMode: boolean; interactive: boolean }) {
  const showLabels = useApp((s) => s.showLabels);
  const selectRoom = useApp((s) => s.selectRoom);
  const focusRoomCutaway = useApp((s) => s.focusRoomCutaway);
  const accent = useApp((s) => s.custom.accentColor);
  if (walkMode) return null;
  const roomChip = (r: Room, muted: boolean) => {
    const sel = ctx.selRoom.id === r.id && (ctx.focus === 'room' || ctx.focus === 'unit' ? true : r.id === ctx.selRoom.id);
    return (
      <Html
        key={r.id}
        position={[r.label[0], 0.9, r.label[1]]}
        center
        zIndexRange={[20, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`rlabel ${sel ? 'sel' : ''} ${muted ? 'muted' : ''}`}
          style={sel ? { background: accent, borderColor: accent } : undefined}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            selectRoom(r.id);
          }}
        >
          <span className="rlabel-name">{r.name}</span>
          {sel && <span className="rlabel-dims">{r.dims} · {Math.round(r.area)} sft</span>}
        </div>
      </Html>
    );
  };

  const nodes: JSX.Element[] = [];
  if (ctx.focus === 'all') {
    // unit badges
    PLAN.units.forEach((u) => {
      const meta = UNIT_META[u.id];
      nodes.push(
        <Html key={`u-${u.id}`} position={[u.badge[0], 1.2, u.badge[1]]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
          <div className="unit-badge" style={{ borderColor: meta.color }}>
            <i style={{ background: meta.color }} />
            <div>
              <strong>{meta.label}</strong>
              <span>{u.area} sft · {meta.long}</span>
            </div>
          </div>
        </Html>,
      );
    });
    if (showLabels) {
      ROOMS.forEach((r) => {
        if (r.id === ctx.selRoom.id) return;
        if (r.unit === 'common') return;
        if (r.area >= 64) nodes.push(roomChip(r, !showLabels));
      });
    }
  } else if (ctx.focus === 'unit') {
    if (showLabels) {
      ctx.unitRooms.forEach((r) => { if (r.id !== ctx.selRoom.id) nodes.push(roomChip(r, false)); });
    }
  }
  if (ctx.focus !== 'all' || showLabels || ctx.selRoom) {
    if (ctx.focus !== 'unit') {
      const r = ROOMS.find((x) => x.id === ctx.selRoom.id);
      if (r && roomVisible(r, ctx, walkMode)) nodes.push(roomChip(r, false));
    } else {
      nodes.push(roomChip(ctx.selRoom, false));
    }
  }
  void interactive;
  return <>{nodes}</>;
}

/* ------------------------------------------------------------------ */
/* Building root                                                       */
/* ------------------------------------------------------------------ */
export function Building({ forceFurnished, walkMode = false, interactive = false, pickRooms, labels = true, castFurniture }: BuildingProps) {
  const focusMode = useApp((s) => s.focusMode);
  const isolateUnit = useApp((s) => s.isolateUnit);
  const selectedRoomId = useApp((s) => s.selectedRoomId);
  const wallsVisible = useApp((s) => s.wallsVisible);
  const ceilingsVisible = useApp((s) => s.ceilingsVisible);
  const roofVisible = useApp((s) => s.roofVisible);
  const custom = useApp((s) => s.custom);
  const mood = TIME_MOODS[custom.timeOfDay];

  const selRoom = ROOM_MAP[selectedRoomId] ?? ROOMS[0];
  const selBBox = useMemo(() => roomBounds(selRoom), [selRoom]);
  const focus: ShellCtx['focus'] = walkMode ? 'all' : focusMode;
  const unit = isolateUnit;
  const unitRooms = useMemo(() => ROOMS.filter((r) => r.unit === unit), [unit]);
  const ctx: ShellCtx = useMemo(() => ({ focus, unit, selRoom, selBBox, unitRooms }), [focus, unit, selRoom, selBBox, unitRooms]);

  const frameCol = FRAME_COLORS[custom.windowFrame];
  const leafCol = DOOR_COLORS[custom.doorFinish];
  const wallCol = custom.wallColor;
  const capped = !ceilingsVisible && !roofVisible;
  const showRoof = roofVisible && focus === 'all' && !walkMode;
  const showCeilings = walkMode || (ceilingsVisible && !walkMode);
  const castFurn = castFurniture ?? (focus !== 'all');

  return (
    <group>
      <SceneLights mood={mood} intensity={custom.lightIntensity} lampsOn={custom.lampsOn} walkMode={walkMode} />
      <Site mood={mood} />
      <Floors ctx={ctx} walkMode={walkMode} pickRooms={pickRooms ?? interactive} />
      {wallsVisible ? (
        <>
          <Walls ctx={ctx} walkMode={walkMode} wallColor={wallCol} capped={capped} accent={custom.accentColor} />
          <Windows ctx={ctx} walkMode={walkMode} wallColor={wallCol} frameCol={frameCol} accent={custom.accentColor} mood={mood} />
          <Doors ctx={ctx} walkMode={walkMode} wallColor={wallCol} leafCol={leafCol} accent={custom.accentColor} frameCol={frameCol} />
          <Rails ctx={ctx} walkMode={walkMode} frameCol={frameCol} accent={custom.accentColor} />
        </>
      ) : (
        <Walls ctx={ctx} walkMode={walkMode} wallColor={wallCol} capped={capped} accent={custom.accentColor} structureOnly />
      )}
      <Core ctx={ctx} walkMode={walkMode} frameCol={frameCol} accent={custom.accentColor} wallColor={wallCol} />
      {showCeilings && <Ceilings ctx={ctx} walkMode={walkMode} color={custom.ceilingColor} accent={custom.accentColor} />}
      {showRoof && <Roof mood={mood} accent={custom.accentColor} />}
      <FurnitureLayer ctx={ctx} walkMode={walkMode} forceFurnished={forceFurnished} interactive={interactive} castFurniture={castFurn} />
      {labels && <Labels ctx={ctx} walkMode={walkMode} interactive={interactive} />}
    </group>
  );
}

export { ACCEPT_FURNITURE };
