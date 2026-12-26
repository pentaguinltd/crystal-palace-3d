import { CATALOG_MAP, PALETTE, defaultFinish } from './catalog';
import type { Placement } from '../types';

type Seed = [type: string, x: number, z: number, rot?: number, color?: string, finish?: string, scale?: number];

const P = PALETTE;

/**
 * Curated "original" layouts inspired by the furniture symbols on the supplied plan.
 * Coordinates are in feet; rot is clockwise plan degrees.
 */
const SEEDS: Record<string, Seed[]> = {
  // ================= UNIT A =================
  'a-toilet-1': [
    ['shower', 2.4, 2.05, 0, P.white, 'Honed', 0.92],
    ['toilet', 6.1, 2.75, 90, P.white, 'Gloss', 0.9],
    ['vanity-small', 2.3, 4.48, 180, P.oak, 'Oak'],
  ],
  'a-chbed': [
    ['double-bed', 4.3, 9.7, 270, P.sage, 'Linen'],
    ['nightstand', 3.1, 6.85, 0, P.oak, 'Oak', 0.9],
    ['wardrobe-wide', 8.0, 15.15, 180, P.oak, 'Oak'],
    ['desk', 10.4, 8.7, 90, P.oak, 'Oak', 0.9],
    ['study-chair', 8.85, 8.7, 90, P.forest, 'Velvet'],
    ['rug', 6.4, 10.4, 90, P.cream, 'Linen', 0.82],
    ['plant', 1.55, 14.9, 0, P.terracotta, 'Matte', 0.85],
  ],
  'a-toilet-2': [
    ['shower', 2.55, 18.95, 0, P.white, 'Honed', 0.95],
    ['toilet', 5.05, 18.4, 180, P.white, 'Gloss', 0.86],
    ['vanity', 6.85, 17.55, 0, P.sage, 'Oak', 0.82],
  ],
  'a-dining': [
    ['dining-6', 4.65, 27.65, 90, P.camel, 'Leather'],
    ['pendant', 4.65, 27.65, 0, P.mustard, 'Brushed', 0.9],
    ['plant', 11.65, 23.55, 0, P.terracotta, 'Matte', 0.9],
    ['artwork', 7.2, 23.45, 180, P.terracotta, 'Oak'],
  ],
  'a-living': [
    ['sofa', 16.4, 18.45, 180, P.sage, 'Linen'],
    ['armchair', 22.25, 21.3, 270, P.camel, 'Leather'],
    ['coffee-table', 17.1, 21.75, 0, P.walnut, 'Walnut'],
    ['rug', 17.2, 21.35, 0, P.cream, 'Linen', 0.95],
    ['tv-unit', 18.4, 24.95, 180, P.walnut, 'Walnut'],
    ['side-table', 21.3, 18.5, 0, P.walnut, 'Walnut', 0.9],
    ['plant-large', 10.25, 23.75, 0, P.terracotta, 'Matte', 0.85],
    ['floor-lamp', 13.2, 17.65, 0, P.mustard, 'Brushed'],
    ['artwork', 15.6, 16.95, 0, P.sage, 'Oak'],
  ],
  'a-hall': [
    ['console', 10.0, 35.65, 270, P.walnut, 'Walnut', 0.86],
    ['mirror', 9.55, 35.65, 270, P.oak, 'Oak', 0.85],
    ['plant', 12.1, 26.7, 0, P.terracotta, 'Matte', 0.8],
  ],
  'a-kitchen': [
    ['kitchen-l', 5.0, 35.05, 180, P.sage, 'Oak', 0.98],
    ['fridge', 2.45, 33.3, 0, P.slate, 'Brushed', 0.84],
    ['pendant', 4.2, 34.2, 0, P.mustard, 'Brushed', 0.75],
    ['plant-small', 4.5, 32.35, 0, P.cream, 'Honed', 0.68],
  ],
  'a-mbed': [
    ['king-bed', 6.15, 45.3, 270, P.linen, 'Linen'],
    ['nightstand', 2.95, 49.3, 270, P.walnut, 'Walnut', 0.9],
    ['wardrobe-wide', 5.4, 39.95, 0, P.oak, 'Oak'],
    ['dresser', 11.9, 42.0, 90, P.walnut, 'Walnut', 0.92],
    ['armchair', 11.0, 47.7, 300, P.mustard, 'Velvet'],
    ['floor-lamp', 12.2, 50.35, 0, P.mustard, 'Brushed', 0.92],
    ['rug', 7.3, 45.2, 90, P.cream, 'Linen', 0.88],
    ['artwork', 9.2, 39.0, 0, P.terracotta, 'Oak', 0.85],
  ],
  'a-toilet-3': [
    ['toilet', 8.05, 53.0, 270, P.white, 'Gloss', 0.9],
    ['vanity-small', 8.15, 55.25, 180, P.oak, 'Oak', 0.93],
    ['shower', 11.0, 54.25, 0, P.white, 'Honed', 0.94],
  ],
  'a-ver-1': [
    ['bistro-set', 11.2, 4.25, 0, P.teal, 'Oak'],
    ['planter', 14.15, 4.95, 0, P.terracotta, 'Honed', 0.92],
    ['plant', 8.95, 4.95, 0, P.terracotta, 'Matte', 0.82],
  ],
  'a-ver-g': [
    ['deck-chair', 25.95, 10.05, 0, P.cream, 'Linen'],
    ['side-table', 27.62, 10.3, 0, P.teal, 'Oak', 0.86],
    ['plant', 29.3, 10.3, 0, P.terracotta, 'Matte', 0.68],
  ],
  'a-ver-2': [
    ['bistro-set', 4.8, 54.55, 0, P.terracotta, 'Oak', 0.9],
    ['plant-small', 2.3, 55.4, 0, P.ink, 'Honed', 0.8],
  ],

  // ================= UNIT B =================
  'b-gbed': [
    ['double-bed', 18.55, 29.85, 0, P.teal, 'Velvet'],
    ['wardrobe-compact', 14.25, 30.6, 270, P.oak, 'Oak'],
    ['nightstand', 15.15, 27.4, 0, P.walnut, 'Walnut', 0.86],
    ['dresser', 23.55, 29.0, 90, P.walnut, 'Walnut', 0.92],
    ['rug', 18.55, 30.3, 0, P.cream, 'Linen', 0.84],
    ['plant', 22.8, 34.4, 0, P.terracotta, 'Matte', 0.78],
  ],
  'b-toilet-1': [
    ['shower', 18.9, 37.55, 0, P.white, 'Honed', 0.94],
    ['toilet', 23.3, 36.75, 0, P.white, 'Gloss', 0.85],
    ['vanity-small', 21.15, 38.55, 180, P.oak, 'Oak', 0.95],
  ],
  'b-cbed': [
    ['double-bed', 20.9, 45.2, 270, P.blush, 'Linen'],
    ['nightstand', 18.1, 41.65, 270, P.oak, 'Oak', 0.86],
    ['nightstand', 18.1, 48.75, 270, P.oak, 'Oak', 0.86],
    ['desk', 21.5, 41.0, 0, P.oak, 'Oak', 0.9],
    ['study-chair', 21.5, 42.85, 0, P.mustard, 'Velvet'],
    ['bookshelf', 28.3, 42.8, 90, P.oak, 'Oak', 0.92],
    ['wardrobe', 27.8, 48.0, 90, P.cream, 'Matte lacquer'],
    ['rug', 21.0, 45.4, 270, P.sage, 'Linen', 0.85],
    ['plant', 26.5, 50.4, 0, P.terracotta, 'Matte', 0.8],
  ],
  'b-kitchen': [
    ['kitchen-counter', 34.0, 45.6, 90, P.navy, 'Oak', 0.95],
    ['fridge', 30.75, 43.0, 0, P.slate, 'Brushed', 0.84],
    ['tall-pantry', 34.15, 50.7, 90, P.navy, 'Oak', 0.9],
    ['pendant', 31.7, 46.3, 0, P.mustard, 'Brushed', 0.75],
    ['plant-small', 30.2, 46.4, 0, P.cream, 'Honed', 0.7],
  ],
  'b-mbed': [
    ['king-bed', 43.3, 43.0, 0, P.linen, 'Linen'],
    ['nightstand', 45.95, 40.15, 0, P.walnut, 'Walnut', 0.88],
    ['wardrobe', 36.8, 44.2, 270, P.oak, 'Oak'],
    ['dresser', 45.95, 49.15, 90, P.walnut, 'Walnut', 0.92],
    ['armchair', 38.45, 48.85, 300, P.forest, 'Velvet'],
    ['floor-lamp', 36.85, 48.15, 0, P.mustard, 'Brushed', 0.9],
    ['rug', 43.3, 44.5, 0, P.cream, 'Linen', 0.86],
    ['artwork', 42.4, 38.7, 0, P.sage, 'Oak', 0.9],
  ],
  'b-living': [
    ['dining-6', 31.0, 32.0, 0, P.terracotta, 'Leather'],
    ['pendant', 31.0, 32.0, 0, P.mustard, 'Brushed', 0.95],
    ['sideboard', 30.5, 37.05, 0, P.walnut, 'Walnut', 0.95],
    ['plant-large', 26.3, 36.55, 0, P.terracotta, 'Matte', 0.82],
    ['sofa', 42.0, 36.3, 0, P.terracotta, 'Linen'],
    ['tv-unit', 43.0, 27.15, 0, P.walnut, 'Walnut'],
    ['coffee-table', 42.2, 31.8, 0, P.oak, 'Oak'],
    ['rug', 42.2, 31.9, 0, P.sage, 'Linen', 0.95],
    ['armchair', 45.35, 31.6, 270, P.sage, 'Velvet'],
    ['armchair', 38.35, 31.8, 90, P.camel, 'Leather'],
    ['floor-lamp', 45.8, 35.2, 0, P.mustard, 'Brushed', 0.92],
    ['artwork', 31.0, 37.75, 0, P.mustard, 'Oak', 0.95],
  ],
  'b-hall': [
    ['console', 33.25, 40.05, 180, P.walnut, 'Walnut', 0.85],
    ['plant', 29.55, 39.0, 0, P.terracotta, 'Matte', 0.75],
    ['artwork', 33.3, 38.25, 180, P.terracotta, 'Oak', 0.82],
  ],
  'b-toilet-2': [
    ['toilet', 42.2, 52.9, 270, P.white, 'Gloss', 0.88],
    ['vanity-small', 41.95, 55.3, 180, P.oak, 'Oak', 0.94],
    ['shower', 45.35, 54.65, 0, P.white, 'Honed', 0.85],
  ],
  'b-ver-1': [
    ['deck-chair', 18.25, 54.3, 180, P.sage, 'Linen'],
    ['side-table', 20.45, 55.25, 0, P.terracotta, 'Oak', 0.86],
    ['plant-small', 21.25, 52.95, 0, P.terracotta, 'Honed', 0.8],
  ],
  'b-ver-2': [
    ['planter', 31.4, 55.45, 0, P.terracotta, 'Honed', 0.95],
    ['planter-small', 34.3, 55.35, 0, P.ink, 'Honed', 0.85],
    ['side-table', 30.05, 53.85, 0, P.teal, 'Oak', 0.85],
  ],
  'b-ver-3': [
    ['deck-chair', 37.0, 54.3, 180, P.terracotta, 'Linen'],
    ['plant-small', 39.55, 55.35, 0, P.ink, 'Honed', 0.82],
    ['plant', 39.45, 52.85, 0, P.terracotta, 'Matte', 0.7],
  ],

  // ================= UNIT C =================
  'c-living': [
    ['sofa', 56.75, 22.9, 270, P.terracotta, 'Velvet'],
    ['coffee-table', 53.6, 22.8, 90, P.walnut, 'Walnut'],
    ['rug', 53.4, 22.9, 90, P.cream, 'Linen', 0.92],
    ['armchair', 51.45, 18.25, 165, P.sage, 'Linen'],
    ['armchair', 54.35, 18.25, 195, P.sage, 'Linen'],
    ['side-table', 55.9, 18.55, 0, P.walnut, 'Walnut', 0.82],
    ['floor-lamp', 57.5, 19.2, 0, P.mustard, 'Brushed', 0.92],
    ['plant-large', 48.95, 28.3, 0, P.terracotta, 'Matte', 0.85],
    ['artwork', 51.5, 29.7, 0, P.blush, 'Oak', 0.95],
  ],
  'c-dining': [
    ['dining-8', 52.35, 34.5, 0, P.sage, 'Velvet'],
    ['pendant', 52.35, 34.5, 0, P.mustard, 'Brushed', 0.95],
    ['sideboard', 50.0, 39.05, 0, P.walnut, 'Walnut'],
    ['plant-large', 60.6, 38.8, 0, P.terracotta, 'Matte', 0.88],
    ['artwork', 50.0, 39.65, 0, P.sage, 'Oak', 0.95],
  ],
  'c-gbed': [
    ['queen-bed', 63.8, 23.9, 0, P.navy, 'Velvet'],
    ['nightstand', 59.8, 21.1, 0, P.oak, 'Oak', 0.88],
    ['nightstand', 67.75, 21.1, 0, P.oak, 'Oak', 0.88],
    ['wardrobe-compact', 59.8, 24.25, 270, P.cream, 'Matte lacquer'],
    ['dresser', 66.0, 28.55, 180, P.walnut, 'Walnut', 0.94],
    ['armchair', 67.6, 25.1, 300, P.blush, 'Velvet', 0.9],
    ['rug', 63.8, 24.75, 0, P.cream, 'Linen', 0.88],
    ['plant', 59.55, 28.3, 0, P.terracotta, 'Matte', 0.72],
    ['artwork', 63.8, 20.15, 0, P.navy, 'Oak', 0.95],
  ],
  'c-toilet-1': [
    ['toilet', 66.35, 31.05, 0, P.white, 'Gloss', 0.9],
    ['vanity-small', 65.95, 33.3, 180, P.oak, 'Oak', 0.94],
    ['shower', 69.8, 31.65, 0, P.white, 'Honed', 0.96],
  ],
  'c-kitchen': [
    ['kitchen-compact', 68.75, 37.18, 90, P.navy, 'Oak'],
    ['fridge', 64.1, 38.45, 270, P.slate, 'Brushed', 0.85],
    ['pendant', 66.2, 37.8, 0, P.mustard, 'Brushed', 0.75],
    ['plant-small', 63.85, 36.15, 0, P.cream, 'Honed', 0.65],
  ],
  'c-cbed': [
    ['queen-bed', 51.2, 44.8, 0, P.sage, 'Linen'],
    ['nightstand', 54.95, 41.95, 0, P.oak, 'Oak', 0.86],
    ['desk', 48.15, 49.45, 270, P.oak, 'Oak', 0.9],
    ['study-chair', 49.9, 49.4, 270, P.terracotta, 'Velvet', 0.95],
    ['wardrobe', 57.25, 47.0, 90, P.cream, 'Matte lacquer'],
    ['rug', 51.2, 45.0, 0, P.cream, 'Linen', 0.86],
    ['bookshelf', 56.7, 41.7, 0, P.oak, 'Oak', 0.82],
    ['plant', 48.0, 41.9, 0, P.terracotta, 'Matte', 0.75],
  ],
  'c-mbed': [
    ['king-bed', 62.75, 46.05, 270, P.camel, 'Leather'],
    ['nightstand', 59.8, 41.7, 270, P.walnut, 'Walnut', 0.88],
    ['nightstand', 59.8, 50.35, 270, P.walnut, 'Walnut', 0.88],
    ['wardrobe-wide', 67.15, 41.5, 0, P.oak, 'Oak'],
    ['armchair', 68.3, 44.6, 180, P.terracotta, 'Velvet'],
    ['side-table', 69.65, 47.05, 0, P.walnut, 'Walnut', 0.82],
    ['floor-lamp', 68.3, 49.9, 0, P.mustard, 'Brushed', 0.9],
    ['rug', 63.5, 46.2, 90, P.cream, 'Linen', 0.88],
    ['artwork', 62.8, 40.75, 0, P.terracotta, 'Oak', 0.95],
  ],
  'c-toilet-2': [
    ['shower', 48.95, 53.55, 0, P.white, 'Honed', 0.94],
    ['toilet', 52.05, 52.95, 90, P.white, 'Gloss', 0.88],
    ['vanity-small', 51.9, 55.3, 180, P.oak, 'Oak', 0.94],
  ],
  'c-toilet-3': [
    ['shower', 60.55, 53.55, 0, P.white, 'Honed', 0.94],
    ['toilet', 63.95, 52.95, 90, P.white, 'Gloss', 0.88],
    ['vanity-small', 64.05, 55.3, 180, P.oak, 'Oak', 0.94],
  ],
  'c-ver-1': [
    ['deck-chair', 54.55, 54.3, 180, P.cream, 'Linen'],
    ['side-table', 57.0, 53.05, 0, P.teal, 'Oak', 0.84],
    ['plant-small', 57.5, 55.4, 0, P.terracotta, 'Honed', 0.82],
  ],
  'c-ver-2': [
    ['deck-chair', 66.95, 54.5, 180, P.navy, 'Linen'],
    ['side-table', 68.65, 53.8, 0, P.teal, 'Oak', 0.8],
    ['planter', 69.85, 55.45, 0, P.terracotta, 'Honed', 0.65],
  ],
  'c-ver-top': [
    ['plant', 71.3, 21.5, 0, P.terracotta, 'Matte', 0.8],
    ['planter', 71.55, 24.5, 90, P.terracotta, 'Honed', 0.95],
    ['plant-small', 71.4, 27.9, 0, P.ink, 'Honed', 0.85],
  ],

  // ================= COMMON =================
  lobby: [
    ['console', 32.65, 14.38, 0, P.walnut, 'Walnut', 0.92],
    ['artwork', 32.65, 13.72, 0, P.sage, 'Oak', 1.0],
    ['plant-large', 32.2, 24.45, 0, P.terracotta, 'Matte', 0.86],
    ['bench', 43.7, 24.95, 180, P.camel, 'Leather'],
    ['rug', 36.6, 23.55, 0, P.sage, 'Linen', 0.86],
    ['floor-lamp', 45.65, 22.5, 0, P.mustard, 'Brushed', 0.9],
  ],
  lift: [],
  stair: [],
};

function expand(seeds: Seed[]): Placement[] {
  const out: Placement[] = [];
  seeds.forEach((s, i) => {
    const def = CATALOG_MAP[s[0]];
    if (!def) {
      console.warn('[layouts] unknown furniture type', s[0]);
      return;
    }
    out.push({
      id: `orig-${i}-${s[0]}`,
      type: s[0],
      roomId: '',
      x: s[1],
      z: s[2],
      rot: s[3] ?? 0,
      scale: s[6] ?? 1,
      color: s[4] ?? def.colors[0],
      finish: s[5] ?? defaultFinish(def),
    });
  });
  return out;
}

export const ORIGINAL_LAYOUTS: Record<string, Placement[]> = Object.fromEntries(
  Object.entries(SEEDS).map(([roomId, seeds]) => [
    roomId,
    expand(seeds).map((it, i) => ({ ...it, roomId, id: `orig-${roomId}-${i}` })),
  ]),
);

export function buildOriginalPlacements(): Placement[] {
  return Object.values(ORIGINAL_LAYOUTS).flat().map((it) => ({ ...it }));
}

export function defaultColorFor(type: string): string {
  return CATALOG_MAP[type]?.colors[0] ?? '#8f9f86';
}
