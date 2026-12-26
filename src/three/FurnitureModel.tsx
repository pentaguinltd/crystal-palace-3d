import { CATALOG_MAP, surfaceProps } from '../data/catalog';
import {
  ArtworkModel, ArmchairModel, BedModel, BenchModel, BistroSetModel, BookshelfModel, BunkBedModel, CoffeeTableModel, ConsoleModel,
  CurtainsModel, DeckChairModel, DeskModel, DiningSetModel, DresserModel, FloorLampModel, MirrorModel, NightstandModel, PendantModel,
  PlantModel, RugModel, SideTableModel, SideboardModel, SofaModel, StudyChairModel, TVUnitModel, WardrobeModel, type ModelProps,
} from './modelsSoft';
import {
  BathtubModel, FridgeModel, KitchenCounterModel, KitchenIslandModel, KitchenLModel, ShowerModel, TallPantryModel, ToiletModel, VanityModel, WasherModel,
} from './modelsService';

export function FurnitureModel({ type, color, finish, lampsOn = false }: { type: string; color: string; finish: string; lampsOn?: boolean }) {
  const def = CATALOG_MAP[type];
  if (!def) return null;
  const sur = surfaceProps(def.finishKind, finish);
  const props: ModelProps = { w: def.w, d: def.d, h: def.h, color, sur, lampsOn };

  switch (type) {
    case 'single-bed': return <BedModel {...props} kind="single" />;
    case 'double-bed': return <BedModel {...props} kind="double" />;
    case 'queen-bed': return <BedModel {...props} kind="queen" />;
    case 'king-bed': return <BedModel {...props} kind="king" />;
    case 'bunk-bed': return <BunkBedModel {...props} />;
    case 'wardrobe':
    case 'wardrobe-wide':
    case 'wardrobe-compact':
      return <WardrobeModel {...props} />;
    case 'nightstand': return <NightstandModel {...props} />;
    case 'dresser': return <DresserModel {...props} />;
    case 'bench': return <BenchModel {...props} />;
    case 'sofa':
    case 'loveseat':
      return <SofaModel {...props} />;
    case 'l-sofa':
      return <SofaModel {...props} chaise seats={3} />;
    case 'outdoor-sofa':
      return <SofaModel {...props} frameColor="#9b6e43" seats={2} />;
    case 'armchair': return <ArmchairModel {...props} />;
    case 'coffee-table':
    case 'outdoor-table':
      return <CoffeeTableModel {...props} />;
    case 'side-table': return <SideTableModel {...props} />;
    case 'tv-unit':
    case 'media-wall':
      return <TVUnitModel {...props} />;
    case 'dining-4': return <DiningSetModel {...props} count={4} />;
    case 'dining-6': return <DiningSetModel {...props} count={6} />;
    case 'dining-8': return <DiningSetModel {...props} count={8} />;
    case 'sideboard': return <SideboardModel {...props} />;
    case 'bookshelf': return <BookshelfModel {...props} />;
    case 'console': return <ConsoleModel {...props} />;
    case 'rug': return <RugModel {...props} />;
    case 'desk': return <DeskModel {...props} />;
    case 'study-chair': return <StudyChairModel {...props} />;
    case 'kitchen-l':
    case 'kitchen-compact':
      return <KitchenLModel {...props} />;
    case 'kitchen-counter': return <KitchenCounterModel {...props} />;
    case 'kitchen-island': return <KitchenIslandModel {...props} />;
    case 'fridge': return <FridgeModel {...props} />;
    case 'tall-pantry': return <TallPantryModel {...props} />;
    case 'washer': return <WasherModel {...props} />;
    case 'toilet': return <ToiletModel {...props} />;
    case 'vanity': return <VanityModel {...props} />;
    case 'vanity-small': return <VanityModel {...props} compact />;
    case 'shower': return <ShowerModel {...props} />;
    case 'bathtub': return <BathtubModel {...props} />;
    case 'plant': return <PlantModel w={def.w} color={color} tall />;
    case 'plant-large': return <PlantModel w={def.w} color={color} tall />;
    case 'plant-small': return <PlantModel w={def.w} color={color} small />;
    case 'planter': return <PlantModel w={def.w} color={color} outdoorPlanter />;
    case 'planter-small': return <PlantModel w={def.w} color={color} small />;
    case 'floor-lamp': return <FloorLampModel {...props} />;
    case 'pendant': return <PendantModel {...props} />;
    case 'mirror': return <MirrorModel {...props} />;
    case 'artwork': return <ArtworkModel {...props} />;
    case 'curtains': return <CurtainsModel {...props} />;
    case 'bistro-set': return <BistroSetModel {...props} />;
    case 'deck-chair': return <DeckChairModel {...props} />;
    default: return null;
  }
}
