import type { FinishKind, FurnitureDef } from '../types';

export const FINISH_PRESETS: Record<FinishKind, string[]> = {
  fabric: ['Linen', 'Velvet', 'Bouclé', 'Leather'],
  wood: ['Oak', 'Walnut', 'Matte lacquer', 'Gloss lacquer'],
  metal: ['Brushed', 'Polished', 'Powder-coated'],
  matte: ['Matte', 'Satin', 'Gloss'],
  stone: ['Honed', 'Polished', 'Flamed'],
};

export const PALETTE = {
  sage: '#8f9f86',
  olive: '#77805a',
  teal: '#3f6c6a',
  forest: '#2f4a3c',
  linen: '#e6dccb',
  cream: '#f1eadc',
  sand: '#cfb99a',
  camel: '#b58a5c',
  terracotta: '#c06a4c',
  rust: '#9d4f35',
  blush: '#d7a39a',
  mustard: '#d2a24c',
  ink: '#27313a',
  navy: '#2e4057',
  slate: '#5f6a72',
  walnut: '#6b4932',
  oak: '#b48a5e',
  white: '#f4f0e8',
  sky: '#8aa9b8',
  plum: '#68495e',
};

export const COLOR_SWATCHES = [
  PALETTE.sage, PALETTE.olive, PALETTE.teal, PALETTE.forest, PALETTE.linen, PALETTE.cream,
  PALETTE.camel, PALETTE.terracotta, PALETTE.rust, PALETTE.blush, PALETTE.mustard, PALETTE.ink,
  PALETTE.navy, PALETTE.slate, PALETTE.walnut, PALETTE.oak, PALETTE.plum, PALETTE.sky,
];

const def = (
  type: string,
  name: string,
  category: FurnitureDef['category'],
  w: number,
  d: number,
  h: number,
  colors: string[],
  finishKind: FinishKind,
  icon: string,
  extra: Partial<FurnitureDef> = {},
): FurnitureDef => ({ type, name, category, w, d, h, colors, finishKind, icon, ...extra });

export const CATALOG: FurnitureDef[] = [
  // ---------- Bedroom ----------
  def('single-bed', 'Single Bed', 'bedroom', 3.6, 6.8, 3.2, [PALETTE.sage, PALETTE.teal, PALETTE.blush, PALETTE.linen, PALETTE.navy], 'fabric', 'BedDouble', { blurb: 'Twin bed with upholstered headboard' }),
  def('double-bed', 'Double Bed', 'bedroom', 5.0, 6.9, 3.3, [PALETTE.linen, PALETTE.sage, PALETTE.terracotta, PALETTE.navy, PALETTE.blush], 'fabric', 'BedDouble', { blurb: '1.5 m bed with layered linens' }),
  def('queen-bed', 'Queen Bed', 'bedroom', 5.6, 7.0, 3.4, [PALETTE.cream, PALETTE.olive, PALETTE.camel, PALETTE.slate, PALETTE.rust], 'fabric', 'BedDouble', { blurb: 'Queen bed with wide upholstered headboard' }),
  def('king-bed', 'King Bed', 'bedroom', 6.4, 7.2, 3.5, [PALETTE.linen, PALETTE.navy, PALETTE.forest, PALETTE.terracotta, PALETTE.sand], 'fabric', 'BedDouble', { blurb: 'King bed with throw cushions and bench' }),
  def('bunk-bed', 'Bunk Bed', 'bedroom', 3.8, 6.8, 6.4, [PALETTE.oak, PALETTE.white, PALETTE.sage, PALETTE.navy], 'wood', 'BedDouble', { blurb: 'Space-saving two-tier bed' }),
  def('wardrobe', 'Wardrobe', 'bedroom', 5.0, 2.1, 7.2, [PALETTE.oak, PALETTE.walnut, PALETTE.cream, PALETTE.sage, PALETTE.ink], 'wood', 'Archive', { blurb: 'Full-height hinged wardrobe' }),
  def('wardrobe-wide', 'Wide Wardrobe', 'bedroom', 6.4, 2.2, 7.2, [PALETTE.oak, PALETTE.walnut, PALETTE.cream, PALETTE.sage], 'wood', 'Archive', { blurb: 'Four-door wardrobe wall' }),
  def('wardrobe-compact', 'Compact Wardrobe', 'bedroom', 3.2, 2.0, 7.0, [PALETTE.oak, PALETTE.walnut, PALETTE.white, PALETTE.sage], 'wood', 'Archive', { blurb: 'Two-door wardrobe for smaller rooms' }),
  def('nightstand', 'Bedside Table & Lamp', 'bedroom', 1.9, 1.7, 2.6, [PALETTE.walnut, PALETTE.oak, PALETTE.cream, PALETTE.ink], 'wood', 'Lamp', { blurb: 'Drawer bedside table with a warm lamp' }),
  def('dresser', 'Dresser', 'bedroom', 4.4, 1.8, 2.9, [PALETTE.walnut, PALETTE.oak, PALETTE.cream, PALETTE.sage], 'wood', 'Archive', { blurb: 'Six-drawer dresser with mirror' }),
  def('bench', 'Upholstered Bench', 'bedroom', 3.8, 1.6, 1.8, [PALETTE.camel, PALETTE.sage, PALETTE.blush, PALETTE.slate], 'fabric', 'Armchair', { blurb: 'End-of-bed bench with brass legs' }),

  // ---------- Living & Dining ----------
  def('sofa', 'Three-seat Sofa', 'living', 6.8, 3.0, 2.9, [PALETTE.linen, PALETTE.sage, PALETTE.forest, PALETTE.terracotta, PALETTE.slate], 'fabric', 'Sofa', { blurb: 'Deep-seat sofa with scatter cushions' }),
  def('loveseat', 'Loveseat', 'living', 4.9, 3.0, 2.9, [PALETTE.camel, PALETTE.blush, PALETTE.olive, PALETTE.navy], 'fabric', 'Sofa', { blurb: 'Two-seat sofa for compact lounges' }),
  def('l-sofa', 'L-shaped Sectional', 'living', 8.4, 5.9, 2.9, [PALETTE.linen, PALETTE.sage, PALETTE.slate, PALETTE.terracotta], 'fabric', 'Sofa', { blurb: 'Corner sectional with chaise' }),
  def('armchair', 'Lounge Armchair', 'living', 2.9, 2.9, 3.0, [PALETTE.camel, PALETTE.mustard, PALETTE.forest, PALETTE.blush, PALETTE.ink], 'fabric', 'Armchair', { blurb: 'Sculptural accent armchair' }),
  def('coffee-table', 'Coffee Table', 'living', 3.8, 2.1, 1.6, [PALETTE.walnut, PALETTE.oak, PALETTE.cream, PALETTE.ink], 'wood', 'Table2', { blurb: 'Low table with styled tray and books' }),
  def('side-table', 'Side Table', 'living', 1.7, 1.7, 1.9, [PALETTE.walnut, PALETTE.oak, PALETTE.ink, PALETTE.mustard], 'wood', 'Lamp', { blurb: 'Round lamp table' }),
  def('tv-unit', 'TV Console & Screen', 'living', 6.4, 1.6, 5.2, [PALETTE.walnut, PALETTE.oak, PALETTE.ink, PALETTE.cream], 'wood', 'Tv', { blurb: 'Media console with 65" screen' }),
  def('media-wall', 'Low Media Unit', 'living', 5.2, 1.6, 4.6, [PALETTE.oak, PALETTE.walnut, PALETTE.ink, PALETTE.cream], 'wood', 'Tv', { blurb: 'Slim floating TV console' }),
  def('dining-4', 'Dining Set · 4', 'dining', 4.9, 4.7, 3.0, [PALETTE.camel, PALETTE.sage, PALETTE.ink, PALETTE.terracotta], 'fabric', 'Utensils', { blurb: 'Round table with four chairs' }),
  def('dining-6', 'Dining Set · 6', 'dining', 6.4, 4.6, 3.0, [PALETTE.camel, PALETTE.sage, PALETTE.ink, PALETTE.terracotta], 'fabric', 'Utensils', { blurb: 'Six-seat walnut dining table' }),
  def('dining-8', 'Dining Set · 8', 'dining', 7.8, 4.8, 3.0, [PALETTE.camel, PALETTE.sage, PALETTE.ink, PALETTE.terracotta], 'fabric', 'Utensils', { blurb: 'Grand eight-seat dining table' }),
  def('sideboard', 'Sideboard', 'dining', 5.2, 1.7, 2.9, [PALETTE.walnut, PALETTE.oak, PALETTE.cream, PALETTE.ink], 'wood', 'Archive', { blurb: 'Fluted sideboard with styled top' }),
  def('bookshelf', 'Bookcase', 'study', 3.6, 1.2, 6.6, [PALETTE.oak, PALETTE.walnut, PALETTE.ink, PALETTE.cream], 'wood', 'BookOpen', { blurb: 'Open shelving with curated books' }),
  def('console', 'Entry Console', 'decor', 3.8, 1.4, 2.8, [PALETTE.walnut, PALETTE.oak, PALETTE.ink], 'wood', 'Archive', { blurb: 'Slim console with bowl and lamp' }),
  def('rug', 'Area Rug', 'decor', 6.4, 4.2, 0.08, [PALETTE.sand, PALETTE.sage, PALETTE.terracotta, PALETTE.slate, PALETTE.cream, PALETTE.navy], 'fabric', 'Square', { blocking: false, resizable: true, blurb: 'Hand-woven wool rug' }),

  // ---------- Kitchen ----------
  def('kitchen-l', 'L-shaped Kitchen', 'kitchen', 7.6, 6.6, 7.4, [PALETTE.sage, PALETTE.navy, PALETTE.cream, PALETTE.walnut], 'wood', 'CookingPot', { builtin: true, blurb: 'Base + wall cabinets, stone top, sink & hob' }),
  def('kitchen-counter', 'Kitchen Run', 'kitchen', 6.4, 2.4, 7.4, [PALETTE.sage, PALETTE.navy, PALETTE.cream, PALETTE.walnut], 'wood', 'CookingPot', { builtin: true, blurb: 'Straight run with sink and wall cabinets' }),
  def('kitchen-compact', 'Compact L-Kitchen', 'kitchen', 5.6, 5.4, 7.4, [PALETTE.sage, PALETTE.navy, PALETTE.cream, PALETTE.walnut], 'wood', 'CookingPot', { builtin: true, blurb: 'Corner run for compact footprints' }),
  def('kitchen-island', 'Kitchen Island', 'kitchen', 5.2, 2.6, 3.1, [PALETTE.sage, PALETTE.navy, PALETTE.cream, PALETTE.walnut], 'wood', 'CookingPot', { builtin: true, blurb: 'Stone-topped island with storage' }),
  def('fridge', 'Refrigerator', 'kitchen', 2.7, 2.7, 6.6, [PALETTE.slate, PALETTE.white, PALETTE.ink], 'metal', 'Refrigerator', { builtin: true, blurb: 'French-door refrigerator' }),
  def('tall-pantry', 'Tall Pantry', 'kitchen', 2.4, 2.0, 7.4, [PALETTE.sage, PALETTE.navy, PALETTE.cream, PALETTE.walnut], 'wood', 'Package', { builtin: true, blurb: 'Full-height larder cabinet' }),
  def('washer', 'Laundry Stack', 'kitchen', 2.2, 2.2, 5.8, [PALETTE.white, PALETTE.slate], 'metal', 'Package', { builtin: true, blurb: 'Washer + dryer column' }),

  // ---------- Bath ----------
  def('toilet', 'WC', 'bath', 1.6, 2.5, 2.8, [PALETTE.white, PALETTE.cream], 'matte', 'Toilet', { builtin: true, blurb: 'Wall-connected ceramic WC' }),
  def('vanity', 'Vanity & Mirror', 'bath', 3.4, 2.0, 6.6, [PALETTE.oak, PALETTE.walnut, PALETTE.sage, PALETTE.ink], 'wood', 'Bath', { builtin: true, blurb: 'Stone counter with basin and mirror' }),
  def('vanity-small', 'Compact Vanity', 'bath', 2.4, 1.9, 6.4, [PALETTE.oak, PALETTE.walnut, PALETTE.white], 'wood', 'Bath', { builtin: true, blurb: 'Powder-room basin with mirror' }),
  def('shower', 'Glass Shower', 'bath', 3.4, 3.4, 7.2, [PALETTE.white, PALETTE.slate], 'stone', 'ShowerHead', { builtin: true, blurb: 'Frameless glass shower enclosure' }),
  def('bathtub', 'Freestanding Tub', 'bath', 5.6, 2.9, 2.2, [PALETTE.white, PALETTE.cream], 'matte', 'Bath', { builtin: true, blurb: 'Oval freestanding bathtub' }),

  // ---------- Study ----------
  def('desk', 'Study Desk', 'study', 4.4, 2.1, 2.6, [PALETTE.oak, PALETTE.walnut, PALETTE.cream, PALETTE.ink], 'wood', 'Briefcase', { blurb: 'Writing desk with drawers and task lamp' }),
  def('study-chair', 'Desk Chair', 'study', 1.7, 1.7, 3.2, [PALETTE.forest, PALETTE.camel, PALETTE.ink, PALETTE.blush], 'fabric', 'Armchair', { blurb: 'Upholstered swivel chair' }),

  // ---------- Outdoor ----------
  def('bistro-set', 'Bistro Set', 'outdoor', 3.2, 3.2, 2.9, [PALETTE.teal, PALETTE.terracotta, PALETTE.cream, PALETTE.ink], 'wood', 'Utensils', { blurb: 'Round table with two woven chairs' }),
  def('deck-chair', 'Teak Deck Chair', 'outdoor', 2.4, 2.7, 2.9, [PALETTE.cream, PALETTE.sage, PALETTE.terracotta, PALETTE.navy], 'fabric', 'Armchair', { blurb: 'Low lounge chair for balconies' }),
  def('outdoor-sofa', 'Rattan Sofa', 'outdoor', 5.6, 2.9, 2.8, [PALETTE.linen, PALETTE.sage, PALETTE.camel, PALETTE.slate], 'fabric', 'Sofa', { blurb: 'All-weather woven sofa' }),
  def('outdoor-table', 'Garden Table', 'outdoor', 3.0, 2.0, 1.6, [PALETTE.teal, PALETTE.terracotta, PALETTE.oak, PALETTE.ink], 'wood', 'Table2', { blurb: 'Low garden coffee table' }),
  def('planter', 'Planter Box', 'outdoor', 2.9, 1.4, 2.6, [PALETTE.terracotta, PALETTE.ink, PALETTE.cream, PALETTE.sage], 'stone', 'Leaf', { blurb: 'Long planter with layered greenery' }),
  def('planter-small', 'Potted Shrub', 'outdoor', 1.5, 1.5, 2.9, [PALETTE.terracotta, PALETTE.ink, PALETTE.cream], 'stone', 'Leaf', { blurb: 'Glazed pot with foliage' }),

  // ---------- Decor ----------
  def('plant', 'Fiddle-leaf Fig', 'decor', 1.8, 1.8, 4.6, [PALETTE.terracotta, PALETTE.ink, PALETTE.cream, PALETTE.sage], 'stone', 'Leaf', { blocking: false, blurb: 'Indoor plant in earthenware pot' }),
  def('plant-small', 'Potted Shrub', 'decor', 1.5, 1.5, 2.9, [PALETTE.terracotta, PALETTE.ink, PALETTE.cream, PALETTE.white], 'stone', 'Leaf', { blocking: false, blurb: 'Compact indoor plant' }),
  def('plant-large', 'Potted Palm', 'decor', 2.4, 2.4, 6.4, [PALETTE.terracotta, PALETTE.ink, PALETTE.cream], 'stone', 'Leaf', { blocking: false, blurb: 'Statement palm for corners' }),
  def('floor-lamp', 'Floor Lamp', 'decor', 1.4, 1.4, 5.8, [PALETTE.mustard, PALETTE.white, PALETTE.ink, PALETTE.teal], 'metal', 'Lamp', { blocking: false, blurb: 'Arc floor lamp with linen shade' }),
  def('pendant', 'Pendant Light', 'decor', 1.6, 1.6, 10, [PALETTE.mustard, PALETTE.white, PALETTE.ink, PALETTE.terracotta], 'metal', 'Lamp', { blocking: false, resizable: true, blurb: 'Sculptural hanging pendant' }),
  def('mirror', 'Arched Mirror', 'decor', 2.4, 0.5, 6.0, [PALETTE.oak, PALETTE.walnut, PALETTE.ink, PALETTE.mustard], 'wood', 'Square', { blocking: false, blurb: 'Full-height arched wall mirror' }),
  def('artwork', 'Framed Artwork', 'decor', 3.0, 0.4, 3.8, [PALETTE.terracotta, PALETTE.sage, PALETTE.mustard, PALETTE.navy, PALETTE.blush], 'wood', 'Square', { blocking: false, blurb: 'Oversized abstract canvas' }),
  def('curtains', 'Linen Curtains', 'decor', 5.2, 0.6, 9.2, [PALETTE.linen, PALETTE.sage, PALETTE.blush, PALETTE.slate], 'fabric', 'Square', { blocking: false, resizable: true, blurb: 'Floor-skimming drapery pair' }),
];

export const CATALOG_MAP: Record<string, FurnitureDef> = Object.fromEntries(CATALOG.map((c) => [c.type, c]));

export const CATEGORIES: { id: 'all' | FurnitureDef['category']; label: string }[] = [
  { id: 'all', label: 'All pieces' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'living', label: 'Living' },
  { id: 'dining', label: 'Dining' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'bath', label: 'Bath' },
  { id: 'study', label: 'Study' },
  { id: 'outdoor', label: 'Outdoor' },
  { id: 'decor', label: 'Decor' },
];

export function defaultFinish(def: FurnitureDef): string {
  return FINISH_PRESETS[def.finishKind][0];
}

export function surfaceProps(kind: FinishKind, finish: string): { roughness: number; metalness: number; clearcoat?: number } {
  const k = kind;
  if (k === 'fabric') {
    if (finish === 'Velvet') return { roughness: 0.72, metalness: 0.02 };
    if (finish === 'Bouclé') return { roughness: 0.96, metalness: 0 };
    if (finish === 'Leather') return { roughness: 0.4, metalness: 0.05 };
    return { roughness: 0.88, metalness: 0 };
  }
  if (k === 'wood') {
    if (finish === 'Walnut') return { roughness: 0.46, metalness: 0.03 };
    if (finish === 'Matte lacquer') return { roughness: 0.55, metalness: 0.02 };
    if (finish === 'Gloss lacquer') return { roughness: 0.18, metalness: 0.08 };
    return { roughness: 0.62, metalness: 0.02 };
  }
  if (k === 'metal') {
    if (finish === 'Polished') return { roughness: 0.16, metalness: 0.9 };
    if (finish === 'Powder-coated') return { roughness: 0.58, metalness: 0.15 };
    return { roughness: 0.34, metalness: 0.72 };
  }
  if (k === 'stone') {
    if (finish === 'Polished') return { roughness: 0.18, metalness: 0.05 };
    if (finish === 'Flamed') return { roughness: 0.82, metalness: 0.02 };
    return { roughness: 0.5, metalness: 0.03 };
  }
  if (finish === 'Satin') return { roughness: 0.45, metalness: 0.05 };
  if (finish === 'Gloss') return { roughness: 0.15, metalness: 0.08 };
  return { roughness: 0.72, metalness: 0.02 };
}
