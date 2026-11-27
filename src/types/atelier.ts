import { CutoutGarmentStyle } from '../components/ui/CutoutGarment';

export type Category =
  | 'Tất cả'
  | 'Áo sơ mi'
  | 'Áo thun & Nỉ'
  | 'Áo khoác'
  | 'Quần dài & Short'
  | 'Váy & Phụ kiện';

export type GenderGroup = 'nam' | 'nu' | 'unisex';

export type RackGroup =
  | 'so-mi'
  | 'thun-ni'
  | 'ni-cardigan'
  | 'hoodie'
  | 'ao-khoac'
  | 'quan-dai'
  | 'jeans-cargo'
  | 'quan-short'
  | 'nu-so-mi'
  | 'nu-len-khoac'
  | 'nu-dam'
  | 'nu-quan-dai'
  | 'nu-chan-vay';

export type ProductTag = 'MỚI VỀ' | 'BÁN CHẠY' | 'GIỚI HẠN';

export interface GarmentAngle {
  label: string;
  src: string;
  objectPosition?: string;
  scale?: number;
}

export interface ColorVariant {
  name: string;
  hex: string;
  cutoutUrl: string;
  sideCutoutUrl?: string;
  angles?: GarmentAngle[];
}

export interface Garment {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: Exclude<Category, 'Tất cả'>;
  price: number;
  originalPrice?: number;
  tag?: ProductTag;
  drop: 'DROP 01' | 'DROP 02';
  composition: string;
  weight: string;
  origin: string;
  colorway: string;
  colorVariants?: ColorVariant[];
  sizes: string[];
  gender?: GenderGroup;
  fitNote: string;
  description: string;
  fabricNote: string;
  inRack?: boolean;
  rackIndex?: number;
  inBottomRack?: boolean;
  bottomRackIndex?: number;
  rackGroup?: RackGroup;
  cutout: CutoutGarmentStyle;
  angles: GarmentAngle[];
  womensModelAngles?: GarmentAngle[];
}

export interface SneakerItem {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price: number;
  colorway: string;
  cutoutUrl: string;
  sizes: string[];
  description: string;
  image: string;
  angles: string[];
}

export interface ModelLookItem {
  id: string;
  number: string;
  modelName: string;
  vibe: string;
  heightInfo: string;
  cutoutUrl: string;
  pantsCutoutUrl: string;
  items: {
    topGarmentId: string;
    pantsName: string;
    pantsPrice: number;
    pantsId: string;
    sneakerId: string;
  };
}

export interface LookbookHotspot {
  id: string;
  garmentId: string;
  x: number;
  y: number;
  label: string;
}

export interface RunwayLook {
  id: string;
  number: string;
  act: string;
  title: string;
  mood: string;
  caption: string;
  image: string;
  fabricSummary: string;
  hotspots: LookbookHotspot[];
}

export interface CartItem {
  garment: Garment;
  size: string;
  quantity: number;
}
