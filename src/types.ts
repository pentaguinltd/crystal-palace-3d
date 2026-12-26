export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Rect = [number, number, number, number];

export interface Room {
  id: string;
  unit: 'A' | 'B' | 'C' | 'common';
  name: string;
  type: 'bedroom' | 'bath' | 'living' | 'kitchen' | 'circulation' | 'balcony' | 'core';
  dims: string;
  area: number;
  poly: Vec2[];
  label: Vec2;
  outdoor: boolean;
  desc: string;
  features: string;
}

export interface WallDef {
  rect: Rect;
  kind: 'int' | 'ext' | 'column' | 'shaft' | string;
  unit: string;
  h: number;
}

export interface WindowDef {
  id: string;
  rect: Rect;
  plane: 'H' | 'V';
  type: 'std' | 'high' | 'patio' | 'lobby' | string;
  room: string;
  title: string;
  sill: number;
  head: number;
}

export interface DoorDef {
  id: string;
  rect: Rect;
  hinge: Vec2;
  len: number;
  closed: number;
  open: number;
  kind: 'door' | 'entry' | 'patio' | string;
  caption: string;
  horiz: boolean;
}

export interface PlanData {
  source: string;
  scale: { pxPerFt: number; originPx: [number, number] };
  size: [number, number];
  ceilingH: number;
  units: { id: string; name: string; area: number; badge: Vec2 }[];
  rooms: Room[];
  walls: WallDef[];
  windows: WindowDef[];
  doors: DoorDef[];
  rails: [number, number, number, number][];
  liftDoor: { rect: Rect };
  roof: Rect[];
  perimeter: [number, number, number, number][];
  footprintRects: Rect[];
}

export type Category =
  | 'bedroom'
  | 'living'
  | 'dining'
  | 'kitchen'
  | 'bath'
  | 'study'
  | 'outdoor'
  | 'decor';

export type FinishKind = 'fabric' | 'wood' | 'metal' | 'matte' | 'stone';

export interface FurnitureDef {
  type: string;
  name: string;
  category: Category;
  w: number;
  d: number;
  h: number;
  colors: string[];
  finishKind: FinishKind;
  builtin?: boolean;
  blocking?: boolean;
  resizable?: boolean;
  icon: string;
  blurb?: string;
}

export interface Placement {
  id: string;
  type: string;
  roomId: string;
  x: number;
  z: number;
  rot: number; // clockwise plan degrees
  scale: number;
  color: string;
  finish: string;
}

export interface RoomVariation {
  id: string;
  name: string;
  savedAt: number;
  items: Placement[];
}

export interface CustomSettings {
  wallColor: string;
  ceilingColor: string;
  accentColor: string;
  floorStyle: 'oak' | 'walnut' | 'marble' | 'terrazzo' | 'slate';
  doorFinish: 'oak' | 'walnut' | 'charcoal' | 'white';
  windowFrame: 'black' | 'bronze' | 'white';
  kitchenFinish: 'sage' | 'navy' | 'cream' | 'walnut';
  bathFinish: 'ivory' | 'jade' | 'blush' | 'slate';
  timeOfDay: 'day' | 'evening' | 'night';
  lightIntensity: number;
  lampsOn: boolean;
}

export type ViewId =
  | 'overview'
  | 'dollhouse'
  | 'walkthrough'
  | 'residential'
  | 'explorer'
  | 'compare'
  | 'furniture'
  | 'exterior'
  | 'customize';

export type FocusMode = 'all' | 'unit' | 'room';

export interface CameraGoal {
  pos: Vec3;
  target: Vec3;
  nonce: number;
  immediate?: boolean;
  zoom?: number;
}

export interface LiveCam {
  pos: Vec3;
  target: Vec3;
  zoom: number;
  src: string;
}

export interface WalkTeleport {
  roomId: string | null;
  nonce: number;
}
