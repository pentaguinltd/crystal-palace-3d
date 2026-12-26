import type { CustomSettings, Room } from '../types';

export const FLOOR_STYLES: { id: CustomSettings['floorStyle']; label: string; swatch: string; note: string }[] = [
  { id: 'oak', label: 'Natural Oak', swatch: '#c79c6d', note: 'Wide-plank engineered oak' },
  { id: 'walnut', label: 'Smoked Walnut', swatch: '#7b553c', note: 'Deep brown walnut boards' },
  { id: 'marble', label: 'Honed Marble', swatch: '#e8e3da', note: 'Pale stone with soft veining' },
  { id: 'terrazzo', label: 'Terrazzo', swatch: '#d8cfc0', note: 'Warm aggregate chips' },
  { id: 'slate', label: 'Riven Slate', swatch: '#616b70', note: 'Cool blue-grey tiles' },
];

export const DOOR_FINISHES: { id: CustomSettings['doorFinish']; label: string; color: string }[] = [
  { id: 'oak', label: 'Oak', color: '#b68d61' },
  { id: 'walnut', label: 'Walnut', color: '#684631' },
  { id: 'charcoal', label: 'Charcoal', color: '#343a3f' },
  { id: 'white', label: 'Chalk', color: '#efebe2' },
];

export const WINDOW_FRAMES: { id: CustomSettings['windowFrame']; label: string; color: string }[] = [
  { id: 'black', label: 'Black steel', color: '#1c2125' },
  { id: 'bronze', label: 'Bronze', color: '#5b4532' },
  { id: 'white', label: 'White', color: '#e8e4da' },
];

export const KITCHEN_FINISHES: { id: CustomSettings['kitchenFinish']; label: string; color: string }[] = [
  { id: 'sage', label: 'Sage', color: '#8d9d84' },
  { id: 'navy', label: 'Ink Navy', color: '#2f4055' },
  { id: 'cream', label: 'Warm Cream', color: '#e7dcc9' },
  { id: 'walnut', label: 'Walnut', color: '#7a543b' },
];

export const BATH_FINISHES: { id: CustomSettings['bathFinish']; label: string; color: string }[] = [
  { id: 'ivory', label: 'Ivory stone', color: '#e8e2d6' },
  { id: 'jade', label: 'Jade green', color: '#9db8a8' },
  { id: 'blush', label: 'Clay blush', color: '#dfbeb3' },
  { id: 'slate', label: 'Storm slate', color: '#6b7880' },
];

export const WALL_SWATCHES = ['#ece4d6', '#f3ece0', '#e3ddcf', '#d8e0d8', '#cfd8d7', '#e6d4c5', '#d9c9b6', '#c8c9c4', '#8f9f86', '#34453f', '#2f3a45', '#b98062'];
export const CEILING_SWATCHES = ['#f6f1e7', '#ffffff', '#efe7d9', '#e3e8e5', '#e9dfd0', '#d9dde0'];
export const ACCENT_SWATCHES = ['#c0744d', '#b58a3c', '#3f7c76', '#8f9f86', '#2e4057', '#68495e', '#9d4f35', '#27313a'];

export const FLOOR_COLORS: Record<CustomSettings['floorStyle'], string> = {
  oak: '#c69a6b', walnut: '#7a543b', marble: '#e7e2d9', terrazzo: '#d8cfc0', slate: '#636d72',
};
export const DOOR_COLORS: Record<CustomSettings['doorFinish'], string> = {
  oak: '#b68d61', walnut: '#684631', charcoal: '#343a3f', white: '#efebe2',
};
export const FRAME_COLORS: Record<CustomSettings['windowFrame'], string> = {
  black: '#1c2125', bronze: '#5b4532', white: '#e8e4da',
};
export const KITCHEN_COLORS: Record<CustomSettings['kitchenFinish'], string> = {
  sage: '#8d9d84', navy: '#2f4055', cream: '#e7dcc9', walnut: '#7a543b',
};
export const BATH_COLORS: Record<CustomSettings['bathFinish'], string> = {
  ivory: '#e8e2d6', jade: '#9db8a8', blush: '#dfbeb3', slate: '#6b7880',
};

export interface TimeMood {
  key: CustomSettings['timeOfDay'];
  label: string;
  bg: string; // CSS gradient stops (top, bottom)
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambient: number;
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  glassEmissive: string;
  glassEmissiveIntensity: number;
  glassOpacity: number;
  ground: string;
  lampBoost: number;
  label2: string;
}

export const TIME_MOODS: Record<CustomSettings['timeOfDay'], TimeMood> = {
  day: {
    key: 'day', label: 'Daylight', label2: 'Clear afternoon',
    bg: 'linear-gradient(180deg,#d8e6e8 0%,#ecf1ec 46%,#f7f1e6 100%)',
    hemiSky: '#e8f4ff', hemiGround: '#a59783', hemiIntensity: 1.0, ambient: 0.26,
    sunColor: '#fff1dc', sunIntensity: 2.5, sunPos: [56, 86, 44],
    glassEmissive: '#000000', glassEmissiveIntensity: 0, glassOpacity: 0.3,
    ground: '#a9b496', lampBoost: 0,
  },
  evening: {
    key: 'evening', label: 'Golden hour', label2: 'Low warm sun',
    bg: 'linear-gradient(180deg,#f2c9a4 0%,#efd9c2 45%,#d9c5b6 100%)',
    hemiSky: '#ffe4c4', hemiGround: '#6d5d56', hemiIntensity: 0.6, ambient: 0.18,
    sunColor: '#ffac6b', sunIntensity: 2.25, sunPos: [-68, 34, 52],
    glassEmissive: '#ffb35e', glassEmissiveIntensity: 0.45, glassOpacity: 0.46,
    ground: '#8c8a72', lampBoost: 0.9,
  },
  night: {
    key: 'night', label: 'Night', label2: 'Moonlight & lamps',
    bg: 'linear-gradient(180deg,#0d1824 0%,#1a2938 52%,#2d3742 100%)',
    hemiSky: '#7393c9', hemiGround: '#171d25', hemiIntensity: 0.42, ambient: 0.12,
    sunColor: '#9dbcf5', sunIntensity: 0.7, sunPos: [-42, 66, -24],
    glassEmissive: '#ffc071', glassEmissiveIntensity: 0.85, glassOpacity: 0.62,
    ground: '#1e2a2e', lampBoost: 1.4,
  },
};

export function roomPalette(room: Room, c: CustomSettings) {
  const floor = FLOOR_COLORS[c.floorStyle];
  if (room.type === 'balcony') return { color: '#a17c57', rough: 0.74, metal: 0.02 };
  if (room.type === 'bath') return { color: BATH_COLORS[c.bathFinish], rough: 0.32, metal: 0.02 };
  if (room.type === 'kitchen') return { color: c.floorStyle === 'oak' || c.floorStyle === 'walnut' ? '#d9d3c8' : floor, rough: 0.4, metal: 0.02 };
  if (room.type === 'circulation' || room.type === 'core') return { color: c.floorStyle === 'marble' ? floor : '#d9d2c5', rough: 0.48, metal: 0.03 };
  return { color: floor, rough: c.floorStyle === 'marble' ? 0.25 : 0.58, metal: 0.02 };
}

export function roomFloorLabel(room: Room) {
  return room.outdoor ? 'Balcony deck' : room.type === 'bath' ? 'Tile' : room.type === 'kitchen' ? 'Stone / tile' : room.type === 'bedroom' || room.type === 'living' ? 'Timber floor' : 'Stone';
}
