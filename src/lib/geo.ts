import type { Placement, Room, Vec2, WallDef } from '../types';
import planJson from '../data/plan.json';
import { CATALOG_MAP } from '../data/catalog';

export const PLAN = planJson as unknown as import('../types').PlanData;
export const ROOMS: Room[] = PLAN.rooms;
export const ROOM_MAP: Record<string, Room> = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
export const UNIT_META: Record<string, { label: string; long: string; color: string; blurb: string }> = {
  A: { label: 'Unit A', long: 'West Residence', color: '#3f7d76', blurb: 'Quiet west wing with a children’s bedroom and north verandah, a corner living room and a master suite opening to its own balcony.' },
  B: { label: 'Unit B', long: 'Garden Residence', color: '#c0744d', blurb: 'The largest living and dining room of the floor, wrapped around a central court with three bedrooms and three balconies.' },
  C: { label: 'Unit C', long: 'East Residence', color: '#b58a3c', blurb: 'East wing residence with a long east verandah off the guest bedroom and an open kitchen beside the dining room.' },
  common: { label: 'Common Core', long: 'Lift · Lobby · Stair', color: '#5c6d7e', blurb: 'Shared arrival core: automatic lift, lobby and corridor, and a dog-leg staircase.' },
};

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}
export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}
export function shade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (amount >= 0) return rgbToHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
  return rgbToHex(r * (1 + amount), g * (1 + amount), b * (1 + amount));
}
export function mix(a: string, b: string, t: number): string {
  const ar = hexToRgb(a), br = hexToRgb(b);
  return rgbToHex(ar[0] + (br[0] - ar[0]) * t, ar[1] + (br[1] - ar[1]) * t, ar[2] + (br[2] - ar[2]) * t);
}
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function pointInPoly(x: number, z: number, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az;
  if (dx === 0 && dz === 0) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

export function distToPoly(x: number, z: number, poly: Vec2[]): number {
  let d = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    d = Math.min(d, distToSegment(x, z, a[0], a[1], b[0], b[1]));
  }
  return d;
}

export function roomBounds(room: Room) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of room.poly) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    z0 = Math.min(z0, z); z1 = Math.max(z1, z);
  }
  return { x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 };
}

export function roomAt(x: number, z: number): Room | null {
  for (const r of ROOMS) if (pointInPoly(x, z, r.poly)) return r;
  return null;
}

export function nearestRoom(x: number, z: number, exclude?: (r: Room) => boolean): Room {
  let best = ROOMS[0], bd = Infinity;
  for (const r of ROOMS) {
    if (exclude && exclude(r)) continue;
    const d = pointInPoly(x, z, r.poly) ? 0 : distToPoly(x, z, r.poly);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}

/** Footprint half-extents of a rotated rectangular item. */
export function footprintHalf(w: number, d: number, rotDeg: number, scale: number): [number, number] {
  const a = (rotDeg * Math.PI) / 180;
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return [((w * c + d * s) / 2) * scale, ((w * s + d * c) / 2) * scale];
}

/** Clamp an item centre so its footprint stays inside the room's bounding box. */
export function clampToRoom(room: Room, x: number, z: number, w = 0, d = 0, rot = 0, scale = 1): [number, number] {
  const b = roomBounds(room);
  const [hx, hz] = footprintHalf(w, d, rot, scale);
  const mx = Math.min(hx + 0.12, b.w / 2 - 0.05);
  const mz = Math.min(hz + 0.12, b.d / 2 - 0.05);
  return [
    Math.max(b.x0 + mx, Math.min(b.x1 - mx, x)),
    Math.max(b.z0 + mz, Math.min(b.z1 - mz, z)),
  ];
}

/** Clamp a point to lie inside a room polygon; falls back toward the room label. */
export function clampInsideRoom(room: Room, x: number, z: number): [number, number] {
  const b = roomBounds(room);
  const px = Math.max(b.x0 + 0.35, Math.min(b.x1 - 0.35, x));
  const pz = Math.max(b.z0 + 0.35, Math.min(b.z1 - 0.35, z));
  if (pointInPoly(px, pz, room.poly)) return [px, pz];
  // march toward label until inside
  const lx = room.label[0], lz = room.label[1];
  for (let t = 0.1; t <= 1.001; t += 0.1) {
    const tx = px + (lx - px) * t, tz = pz + (lz - pz) * t;
    if (pointInPoly(tx, tz, room.poly)) return [tx, tz];
  }
  return [lx, lz];
}

export interface Blocker {
  x0: number; x1: number; z0: number; z1: number; id?: string; roomId?: string;
}

export function placementBlockers(items: Placement[], include?: (p: Placement) => boolean): Blocker[] {
  const out: Blocker[] = [];
  for (const it of items) {
    const def = CATALOG_MAP[it.type];
    if (!def || def.blocking === false) continue;
    if (def.h < 0.5) continue;
    if (include && !include(it)) continue;
    const [hx, hz] = footprintHalf(def.w, def.d, it.rot, it.scale);
    out.push({ x0: it.x - hx, x1: it.x + hx, z0: it.z - hz, z1: it.z + hz, id: it.id, roomId: it.roomId });
  }
  return out;
}

export function wallBlockers(walls: WallDef[], filter?: (w: WallDef) => boolean): Blocker[] {
  return walls.filter((w) => (filter ? filter(w) : true)).map((w) => ({ x0: w.rect[0], x1: w.rect[2], z0: w.rect[1], z1: w.rect[3] }));
}

export function circleHitsBoxes(x: number, z: number, radius: number, boxes: Blocker[]): boolean {
  for (const b of boxes) {
    if (x > b.x0 - radius && x < b.x1 + radius && z > b.z0 - radius && z < b.z1 + radius) return true;
  }
  return false;
}

export function insideAnyRoom(x: number, z: number, margin = 0.42): boolean {
  for (const r of ROOMS) if (pointInPoly(x, z, r.poly)) return true;
  for (const r of ROOMS) if (distToPoly(x, z, r.poly) <= margin) return true;
  return false;
}

/** A point inside a room clear of walls and blocking furniture. */
export function findStandPoint(room: Room, placements: Placement[], radius = 0.68): [number, number] {
  const walls = wallBlockers(PLAN.walls, (w) => w.kind !== 'shaft' || true);
  const blockers = placementBlockers(placements, (p) => p.roomId === room.id);
  const b = roomBounds(room);
  let best: [number, number] | null = null;
  let bestScore = Infinity;
  const target: Vec2 = room.label;
  // If the label is inside the polygon it is usually the best candidate
  const candidates: [number, number][] = [[target[0], target[1]], [b.cx, b.cz]];
  for (let x = b.x0 + 0.5; x < b.x1; x += 0.45) {
    for (let z = b.z0 + 0.5; z < b.z1; z += 0.45) candidates.push([x, z]);
  }
  for (const [x, z] of candidates) {
    if (!pointInPoly(x, z, room.poly)) continue;
    if (circleHitsBoxes(x, z, radius, walls)) continue;
    if (circleHitsBoxes(x, z, radius * 0.82, blockers)) continue;
    const score = Math.hypot(x - target[0], z - target[1]);
    if (score < bestScore) { bestScore = score; best = [x, z]; }
  }
  if (best) return best;
  // second pass: ignore furniture
  for (const [x, z] of candidates) {
    if (!pointInPoly(x, z, room.poly)) continue;
    if (circleHitsBoxes(x, z, radius * 0.8, walls)) continue;
    return [x, z];
  }
  return [target[0], target[1]];
}

/** Find a clear spot for a new furniture item inside a room. */
export function findFreeSpot(room: Room, type: string, existing: Placement[]): [number, number, number] {
  const def = CATALOG_MAP[type];
  const b = roomBounds(room);
  const blockers = placementBlockers(existing, (p) => p.roomId === room.id);
  let best: [number, number, number] | null = null;
  let bestScore = Infinity;
  const step = 0.5;
  for (const rot of [0, 90, 180, 270]) {
    const [hx, hz] = footprintHalf(def.w, def.d, rot, 1);
    for (let x = b.x0 + 0.2 + hx; x <= b.x1 - 0.2 - hx; x += step) {
      for (let z = b.z0 + 0.2 + hz; z <= b.z1 - 0.2 - hz; z += step) {
        const corners: [number, number][] = [[x - hx, z - hz], [x + hx, z - hz], [x + hx, z + hz], [x - hx, z + hz]];
        if (!corners.every(([cx, cz]) => pointInPoly(cx, cz, room.poly) || distToPoly(cx, cz, room.poly) < 0.8)) continue;
        let hit = false;
        for (const bl of blockers) {
          if (x + hx + 0.25 > bl.x0 && x - hx - 0.25 < bl.x1 && z + hz + 0.25 > bl.z0 && z - hz - 0.25 < bl.z1) { hit = true; break; }
        }
        if (hit) continue;
        // prefer spots near the room edges (furniture hugs walls) but away from the label
        const edge = Math.min(x - b.x0, b.x1 - x, z - b.z0, b.z1 - z);
        const score = Math.hypot(x - room.label[0], z - room.label[1]) - edge * 0.4 + (rot === 0 ? 0 : 0.4);
        if (score < bestScore) { bestScore = score; best = [x, z, rot]; }
      }
    }
    if (best && rot === 0) break;
  }
  if (best) return best;
  const [cx, cz] = clampInsideRoom(room, room.label[0], room.label[1]);
  return [cx, cz, 0];
}

export function formatFt(n: number): string {
  return `${n.toFixed(2)} ft`;
}
