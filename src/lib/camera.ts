import type { Room, Vec3, ViewId } from '../types';
import { PLAN, ROOMS, roomBounds } from './geo';

export interface CamSpec { pos: Vec3; target: Vec3; zoom?: number }

export const CAM_PRESETS: Record<string, CamSpec> = {
  overview: { pos: [84, 36, 96], target: [37, 4.5, 28] },
  dollhouse: { pos: [37, 63, 94], target: [37, 0, 28.5] },
  top: { pos: [37, 108, 32.5], target: [37, 0, 28.2] },
  exterior: { pos: [54, 23, 108], target: [37, 5, 28] },
  exteriorCorner: { pos: [92, 30, 96], target: [37, 4.5, 28] },
  showroom: { pos: [37, 55, 86], target: [37, 0, 29] },
};

export function unitCam(unit: string): CamSpec {
  const rs = ROOMS.filter((r) => r.unit === unit);
  if (!rs.length) return CAM_PRESETS.dollhouse;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const r of rs) {
    const b = roomBounds(r);
    x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1);
  }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const w = x1 - x0, d = z1 - z0;
  const dist = Math.max(48, Math.max(w * 1.5, d * 1.55));
  return {
    pos: [cx + w * 0.32, Math.max(42, dist * 0.72), cz + dist * 0.82],
    target: [cx, 0.4, cz - 0.4],
  };
}

export function roomCam(room: Room, close = false): CamSpec {
  const b = roomBounds(room);
  const span = Math.max(b.w, b.d, 4);
  const dist = span * (close ? 1.25 : 1.62) + (close ? 7 : 10);
  return {
    pos: [b.cx + span * (close ? 0.2 : 0.32), (close ? 9 : 11) + span * (close ? 0.8 : 0.92), b.cz + dist],
    target: [b.cx, 0.8, b.cz],
  };
}

export function camForView(view: ViewId, opts: { unit?: string; room?: Room | null } = {}): CamSpec {
  switch (view) {
    case 'overview':
      return CAM_PRESETS.overview;
    case 'dollhouse':
      return CAM_PRESETS.dollhouse;
    case 'residential':
      return opts.unit && opts.unit !== 'common' ? unitCam(opts.unit) : CAM_PRESETS.dollhouse;
    case 'explorer':
      return opts.room ? roomCam(opts.room) : CAM_PRESETS.dollhouse;
    case 'compare':
      return CAM_PRESETS.dollhouse;
    case 'furniture':
      return CAM_PRESETS.showroom;
    case 'exterior':
      return CAM_PRESETS.exterior;
    case 'customize':
      return CAM_PRESETS.dollhouse;
    default:
      return CAM_PRESETS.dollhouse;
  }
}

export function boundsOfUnit(unit: string) {
  const rs = ROOMS.filter((r) => r.unit === unit);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const r of rs) {
    const b = roomBounds(r);
    x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); z0 = Math.min(z0, b.z0); z1 = Math.max(z1, b.z1);
  }
  return { x0, x1, z0, z1 };
}

export const PLAN_SIZE = PLAN.size;
