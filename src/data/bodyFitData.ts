import { Garment, SneakerItem } from '../types/atelier';
import { GARMENTS, SNEAKERS } from './atelierData';

export type BodyZone = 'all' | 'top' | 'bottom' | 'foot';
export type FootWidthType = 'slim' | 'standard' | 'wide';
export type TopFitPref = 'clean' | 'relaxed' | 'boxy';
export type BottomFitPref = 'tailored' | 'wide' | 'highwaist';
export type BodyShapeId = 'slim' | 'balanced' | 'belly' | 'athletic';

export interface BodyShapeOption {
  id: BodyShapeId;
  label: string;
  labelEn: string;
  hint: string;
  hintEn: string;
  recommendedTopFit: TopFitPref;
  recommendedBottomFit: BottomFitPref;
}

export const BODY_SHAPE_OPTIONS: BodyShapeOption[] = [
  {
    id: 'slim',
    label: 'Thon gọn',
    labelEn: 'Slim',
    hint: 'Vai gọn, bụng phẳng',
    hintEn: 'Narrow shoulders, flat stomach',
    recommendedTopFit: 'clean',
    recommendedBottomFit: 'highwaist',
  },
  {
    id: 'balanced',
    label: 'Cân đối',
    labelEn: 'Balanced',
    hint: 'Tỷ lệ cơ thể phổ thông',
    hintEn: 'Standard athletic proportion',
    recommendedTopFit: 'relaxed',
    recommendedBottomFit: 'wide',
  },
  {
    id: 'belly',
    label: 'Có bụng',
    labelEn: 'Full Midsection',
    hint: 'Bụng tròn hoặc ngồi nhiều',
    hintEn: 'Rounded waist or desk posture',
    recommendedTopFit: 'boxy',
    recommendedBottomFit: 'wide',
  },
  {
    id: 'athletic',
    label: 'Đậm người',
    labelEn: 'Broad / Muscular',
    hint: 'Vai rộng, ngực & đùi nở',
    hintEn: 'Broad shoulders, chest & thighs',
    recommendedTopFit: 'relaxed',
    recommendedBottomFit: 'wide',
  },
];

export const EU_TO_FOOT_CM: Record<number, number> = {
  38: 24.1,
  39: 24.8,
  40: 25.4,
  41: 26.0,
  42: 26.7,
  43: 27.4,
  44: 28.1,
};

export const FOOT_WIDTH_CM_MAP: Record<FootWidthType, number> = {
  slim: 9.2,
  standard: 9.9,
  wide: 10.8,
};

/** Classify foot width category from measured width in cm. */
export function inferFootWidthFromCm(widthCm: number): FootWidthType {
  if (widthCm <= 9.5) return 'slim';
  if (widthCm >= 10.4) return 'wide';
  return 'standard';
}

/** Estimate chest, belly, waist, and hip measurements automatically from height, weight, and shape. */
export function estimateMeasurementsFromHeightWeight(
  heightCm: number,
  weightKg: number,
  shape: BodyShapeId
): Pick<BodyProfile, 'chestCm' | 'bellyCm' | 'waistCm' | 'hipCm'> {
  const clamp = (val: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, val));

  const baseChest = Math.round(0.32 * heightCm + 0.58 * weightKg);
  const baseWaist = Math.round(0.24 * heightCm + 0.53 * weightKg);
  const baseBelly = baseWaist + 4;
  const baseHip = Math.round(0.34 * heightCm + 0.54 * weightKg);

  const offsets: Record<BodyShapeId, { chest: number; belly: number; waist: number; hip: number }> = {
    slim: { chest: -2, belly: -4, waist: -3, hip: -2 },
    balanced: { chest: 0, belly: 0, waist: 0, hip: 0 },
    belly: { chest: 1, belly: 7, waist: 5, hip: 2 },
    athletic: { chest: 5, belly: 1, waist: 1, hip: 4 },
  };

  const d = offsets[shape];
  return {
    chestCm: clamp(baseChest + d.chest, 80, 120),
    bellyCm: clamp(baseBelly + d.belly, 65, 110),
    waistCm: clamp(baseWaist + d.waist, 60, 102),
    hipCm: clamp(baseHip + d.hip, 82, 118),
  };
}

export interface BodyProfile {
  heightCm: number;
  weightKg: number;
  chestCm: number;
  bellyCm: number;
  waistCm: number;
  hipCm: number;
  footLengthCm: number;
  footWidth: FootWidthType;
  topFitPref: TopFitPref;
  bottomFitPref: BottomFitPref;
}

export const DEFAULT_BODY_PROFILE: BodyProfile = {
  heightCm: 172,
  weightKg: 66,
  chestCm: 94,
  bellyCm: 80,
  waistCm: 76,
  hipCm: 94,
  footLengthCm: 25.8,
  footWidth: 'standard',
  topFitPref: 'relaxed',
  bottomFitPref: 'wide',
};

export const BODY_PROFILE_STORAGE_KEY = 'aurelia_body_profile_v1';

export function loadSavedBodyProfile(): BodyProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BODY_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BodyProfile>;
    return { ...DEFAULT_BODY_PROFILE, ...parsed };
  } catch {
    return null;
  }
}

export function saveBodyProfile(profile: BodyProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BODY_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface BodyPreset {
  id: string;
  label: string;
  labelEn: string;
  summary: string;
  profile: BodyProfile;
}

export const BODY_PRESETS: BodyPreset[] = [
  {
    id: 'slim-petite',
    label: 'Dáng mảnh · Gọn',
    labelEn: 'Slim · Compact',
    summary: '1m63 · 51kg · Bụng 70cm · Eo 65cm · Chân 23.8cm',
    profile: {
      heightCm: 163,
      weightKg: 51,
      chestCm: 84,
      bellyCm: 70,
      waistCm: 65,
      hipCm: 88,
      footLengthCm: 23.8,
      footWidth: 'slim',
      topFitPref: 'clean',
      bottomFitPref: 'highwaist',
    },
  },
  {
    id: 'balanced-studio',
    label: 'Cân đối · Tiêu chuẩn',
    labelEn: 'Balanced · Standard',
    summary: '1m73 · 66kg · Bụng 80cm · Eo 76cm · Chân 25.8cm',
    profile: { ...DEFAULT_BODY_PROFILE },
  },
  {
    id: 'relaxed-belly',
    label: 'Bụng đầy · Thích rộng',
    labelEn: 'Relaxed · Full Midsection',
    summary: '1m71 · 78kg · Bụng 94cm · Eo 88cm · Chân bè 26.2cm',
    profile: {
      heightCm: 171,
      weightKg: 78,
      chestCm: 103,
      bellyCm: 94,
      waistCm: 88,
      hipCm: 102,
      footLengthCm: 26.2,
      footWidth: 'wide',
      topFitPref: 'boxy',
      bottomFitPref: 'wide',
    },
  },
  {
    id: 'tall-athletic',
    label: 'Cao lớn · Vai rộng',
    labelEn: 'Tall · Broad Shoulders',
    summary: '1m82 · 84kg · Ngực 108cm · Eo 86cm · Chân 27.4cm',
    profile: {
      heightCm: 182,
      weightKg: 84,
      chestCm: 108,
      bellyCm: 90,
      waistCm: 86,
      hipCm: 104,
      footLengthCm: 27.4,
      footWidth: 'standard',
      topFitPref: 'relaxed',
      bottomFitPref: 'tailored',
    },
  },
];

export interface PantsProduct {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price: number;
  colorway: string;
  cutoutUrl: string;
  fitTag: 'wide' | 'tailored' | 'highwaist';
  sizes: string[];
  waistRange: [number, number];
  hipMax: number;
  fitSummary: string;
  description: string;
}

export const PANTS_CATALOG: PantsProduct[] = [
  {
    id: 'chino-brown-wide',
    code: 'PNT-01',
    name: 'Quần Kaki Xếp Ly Ống Rộng',
    subtitle: 'Cotton Twill xếp ly đôi · Cạp vừa giấu bụng',
    price: 1450000,
    colorway: 'Nâu Đất Ấm',
    cutoutUrl: '/cutouts/pant-01-front.png',
    fitTag: 'wide',
    sizes: ['28', '29', '30', '31', '32', '34'],
    waistRange: [64, 96],
    hipMax: 112,
    fitSummary: 'Ly trước rộng giúp che bụng dưới và tạo độ rũ thoáng đùi.',
    description:
      'Quần chino dệt twill dày dặn với 2 đường xếp ly sâu ở cạp, phần đùi rộng tự do cho người thích thoải mái khi ngồi hoặc đùi to.',
  },
  {
    id: 'denim-ice-baggy',
    code: 'PNT-02',
    name: 'Quần Jeans Baggy Wash Mềm',
    subtitle: 'Denim 13.5oz · Phom rộng ống suông',
    price: 1580000,
    colorway: 'Xanh Băng Wash',
    cutoutUrl: '/cutouts/pant-02-front.png',
    fitTag: 'wide',
    sizes: ['28', '29', '30', '31', '32', '34'],
    waistRange: [66, 98],
    hipMax: 114,
    fitSummary: 'Ống suông thẳng che bắp chân & hông đầy cực tốt.',
    description:
      'Chất denim 100% cotton đứng phom, hạ đũng nhẹ giúp không kích háng và giữ tỷ lệ chân dài khi phối cùng sneaker.',
  },
  {
    id: 'cargo-charcoal',
    code: 'PNT-03',
    name: 'Quần Parachute Cargo Túi Hộp',
    subtitle: 'Cạp dây rút linh hoạt · Co giãn 6cm eo',
    price: 1650000,
    colorway: 'Xám Than Chì',
    cutoutUrl: '/cutouts/pant-03-front.png',
    fitTag: 'wide',
    sizes: ['S', 'M', 'L', 'XL'],
    waistRange: [66, 102],
    hipMax: 118,
    fitSummary: 'Lưng chun kết hợp dây rút tự chỉnh theo vòng bụng & eo mỗi bữa ăn.',
    description:
      'Mẫu quần dễ mặc nhất cho người hay dao động vòng eo hoặc bụng tròn: lưng co giãn êm, túi hộp cân bằng hông rộng.',
  },
  {
    id: 'trouser-noir',
    code: 'PNT-04',
    name: 'Quần Tây Xếp Ly Đen Nocturne',
    subtitle: 'Len pha thoáng nhẹ · Cạp vừa ống đứng',
    price: 1690000,
    colorway: 'Đen Nocturne',
    cutoutUrl: '/cutouts/pant-04-front.png',
    fitTag: 'tailored',
    sizes: ['28', '29', '30', '31', '32', '34'],
    waistRange: [63, 94],
    hipMax: 108,
    fitSummary: 'Ống đứng gãy nếp dọc giúp đôi chân thon và gọn hơn.',
    description:
      'Quần âu đương đại phù hợp môi trường sáng tạo lẫn tiệc tối: vải rũ ít nhăn, đường ly giữa giữ dáng chân thẳng tắp.',
  },
  {
    id: 'raw-denim-indigo',
    code: 'PNT-05',
    name: 'Quần Raw Denim Indigo Cạp Cao',
    subtitle: 'Selvedge Denim · Tôn vòng eo & kéo dài chân',
    price: 1750000,
    colorway: 'Xanh Chàm Sâu',
    cutoutUrl: '/cutouts/pant-02-indigo.png',
    fitTag: 'highwaist',
    sizes: ['27', '28', '29', '30', '31', '32'],
    waistRange: [60, 88],
    hipMax: 105,
    fitSummary: 'Cạp cao ôm gọn ngang rốn, đặc biệt tôn dáng người từ 1m55–1m74.',
    description:
      'Mẫu denim nhuộm chàm giữ phom cổ điển, phần cạp cao giúp thu gọn vòng eo và tạo hiệu ứng chân dài rõ rệt.',
  },
  {
    id: 'short-kaki-boxy',
    code: 'PNT-06',
    name: 'Quần Short Kaki Boxy Xếp Ly',
    subtitle: 'Cotton Kaki thoáng mát · Dáng trên gối',
    price: 980000,
    colorway: 'Be Cát Ấm',
    cutoutUrl: '/cutouts/short-01-beige.png',
    fitTag: 'wide',
    sizes: ['28', '29', '30', '31', '32', '34'],
    waistRange: [64, 96],
    hipMax: 112,
    fitSummary: 'Ống rộng thoáng đùi, cực kỳ thoải mái khi vận động cả ngày.',
    description:
      'Mẫu short kaki phom hộp dễ mặc với áo thun heavyweight hoặc sơ mi ngắn tay.',
  },
];

export function pantToGarment(pant: PantsProduct): Garment {
  return {
    id: pant.id,
    code: pant.code,
    name: pant.name,
    subtitle: pant.subtitle,
    category: 'Quần dài & Short',
    price: pant.price,
    drop: 'DROP 01',
    composition: 'Cotton & Twill Studio Cao Cấp',
    weight: '390 GSM',
    origin: 'Thiết kế tại Sài Gòn',
    colorway: pant.colorway,
    sizes: pant.sizes,
    fitNote: pant.fitSummary,
    description: pant.description,
    fabricNote: pant.fitSummary,
    cutout: { cutoutUrl: pant.cutoutUrl, sideCutoutUrl: pant.cutoutUrl },
    angles: [{ label: 'Chính diện', src: pant.cutoutUrl, objectPosition: '50% 50%' }],
  };
}

export function sneakerToGarment(sneaker: SneakerItem): Garment {
  return {
    ...GARMENTS[0],
    id: sneaker.id,
    code: sneaker.code,
    name: sneaker.name,
    subtitle: sneaker.subtitle,
    price: sneaker.price,
    colorway: sneaker.colorway,
    sizes: sneaker.sizes,
    fitNote: sneaker.description,
    description: sneaker.description,
    angles: [{ label: 'Chính diện', src: sneaker.cutoutUrl }],
    cutout: {
      ...GARMENTS[0].cutout,
      cutoutUrl: sneaker.cutoutUrl,
    },
  };
}

export function recommendTopSize(profile: BodyProfile): {
  size: 'XS' | 'S' | 'M' | 'L' | 'XL';
  fitStyleLabel: string;
  fitStyleLabelEn: string;
  reason: string;
  reasonEn: string;
} {
  // Use whichever measurement is stricter between chest and belly so shirts never pull across the midsection
  const effectiveTorso = Math.max(profile.chestCm, profile.bellyCm + 10);

  let idx = 1; // S=1, M=2, L=3, XL=4, XS=0
  if (effectiveTorso < 85 && profile.weightKg < 52) idx = 0;
  else if (effectiveTorso < 92 && profile.weightKg < 60) idx = 1;
  else if (effectiveTorso < 99 && profile.weightKg < 70) idx = 2;
  else if (effectiveTorso < 107 && profile.weightKg < 81) idx = 3;
  else idx = 4;

  // Height guard for taller frames so sleeves & hem aren't too short
  if (profile.heightCm >= 178 && idx < 3) idx = 3;
  if (profile.heightCm >= 184 && idx < 4) idx = 4;

  // Adjust subtly by fit preference
  if (profile.topFitPref === 'boxy' && idx < 4 && profile.bellyCm >= 86) {
    idx = Math.min(4, idx + 1);
  } else if (profile.topFitPref === 'clean' && idx > 0 && profile.bellyCm < 78) {
    idx = Math.max(0, idx - 1);
  }

  const sizeMap = ['XS', 'S', 'M', 'L', 'XL'] as const;
  const size = sizeMap[idx];

  const fitStyleLabel =
    profile.bellyCm >= 88
      ? 'Ưu tiên phom Boxy / Vai xuôi che bụng'
      : profile.topFitPref === 'clean'
      ? 'Phom vừa gọn tôn vai & eo'
      : 'Phom Relaxed thoải mái hằng ngày';

  const fitStyleLabelEn =
    profile.bellyCm >= 88
      ? 'Boxy / Drop-shoulder drape for comfort'
      : profile.topFitPref === 'clean'
      ? 'Clean tailored fit for shoulders & waist'
      : 'Relaxed everyday drape';

  const reason =
    profile.bellyCm >= 88
      ? `Vòng bụng ${profile.bellyCm}cm & ngực ${profile.chestCm}cm — chọn Size ${size} phom rộng vừa để phần thân suông, không bị bó khi ngồi.`
      : `Ngực ${profile.chestCm}cm, cao ${profile.heightCm}cm — Size ${size} cho độ rủ vai và chiều dài vạt cân đối nhất.`;

  const reasonEn =
    profile.bellyCm >= 88
      ? `Belly ${profile.bellyCm}cm & chest ${profile.chestCm}cm — Size ${size} relaxed drape keeps the torso clean and comfortable when seated.`
      : `Chest ${profile.chestCm}cm, height ${profile.heightCm}cm — Size ${size} delivers balanced shoulder line and hem proportion.`;

  return { size, fitStyleLabel, fitStyleLabelEn, reason, reasonEn };
}

export function recommendBottomSize(profile: BodyProfile): {
  numericSize: string;
  alphaSize: 'XS' | 'S' | 'M' | 'L' | 'XL';
  reason: string;
} {
  // Consider hip freedom when user prefers wide pants or hip > waist + 22cm
  const effectiveWaist =
    profile.hipCm - profile.waistCm > 24
      ? Math.max(profile.waistCm, Math.round(profile.hipCm - 20))
      : profile.waistCm;

  let numericSize = '30';
  let alphaSize: 'XS' | 'S' | 'M' | 'L' | 'XL' = 'M';

  if (effectiveWaist < 66) {
    numericSize = '27';
    alphaSize = 'XS';
  } else if (effectiveWaist < 71) {
    numericSize = '28';
    alphaSize = 'S';
  } else if (effectiveWaist < 75) {
    numericSize = '29';
    alphaSize = 'S';
  } else if (effectiveWaist < 80) {
    numericSize = '30';
    alphaSize = 'M';
  } else if (effectiveWaist < 85) {
    numericSize = '31';
    alphaSize = 'L';
  } else if (effectiveWaist < 91) {
    numericSize = '32';
    alphaSize = 'L';
  } else {
    numericSize = '34';
    alphaSize = 'XL';
  }

  const reason =
    profile.hipCm - profile.waistCm > 24
      ? `Eo ${profile.waistCm}cm nhưng vòng hông ${profile.hipCm}cm đầy đặn — gợi ý size ${numericSize} (${alphaSize}) dáng xếp ly/ống rộng để thoải mái phần đùi.`
      : `Với vòng eo ${profile.waistCm}cm và chiều cao ${profile.heightCm}cm, size ${numericSize} (${alphaSize}) ôm vừa cạp mà không cần thắt lưng quá chặt.`;

  return { numericSize, alphaSize, reason };
}

export function recommendShoeSize(profile: BodyProfile): {
  size: string;
  baseSize: number;
  wideAdjusted: boolean;
  reason: string;
} {
  // Standard EU chart: CM to EU
  const cm = profile.footLengthCm;
  let base = 41;
  if (cm < 23.1) base = 36;
  else if (cm < 23.7) base = 37;
  else if (cm < 24.4) base = 38;
  else if (cm < 25.1) base = 39;
  else if (cm < 25.7) base = 40;
  else if (cm < 26.4) base = 41;
  else if (cm < 27.1) base = 42;
  else if (cm < 27.8) base = 43;
  else base = 44;

  const wideAdjusted = profile.footWidth === 'wide';
  const finalEu = Math.min(44, Math.max(36, base + (wideAdjusted ? 1 : 0)));

  const reason = wideAdjusted
    ? `Chiều dài bàn chân ${cm.toFixed(1)}cm (chuẩn EU ${base}), nhưng vòng chân bè/mu dày — tăng lên EU ${finalEu} để mũi ngón út & mu chân hoàn toàn thoải mái.`
    : profile.footWidth === 'slim'
    ? `Bàn chân dài ${cm.toFixed(1)}cm và thon gọn — đi đúng EU ${finalEu} ôm vừa vặn phần cổ chân và gót.`
    : `Bàn chân dài ${cm.toFixed(1)}cm phom tiêu chuẩn — chọn EU ${finalEu} dư khoảng 0.5cm đầu ngón rất êm khi đi cả ngày.`;

  return {
    size: String(finalEu),
    baseSize: base,
    wideAdjusted,
    reason,
  };
}

export interface BodyMatchedProduct {
  id: string;
  zone: Exclude<BodyZone, 'all'>;
  zoneLabel: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  isCutout: boolean;
  recommendedSize: string;
  availableSizes: string[];
  matchScore: number;
  fitBadge: string;
  reason: string;
  garment: Garment;
  detailRoute: string;
}

export function matchProductsToBody(profile: BodyProfile): {
  tops: BodyMatchedProduct[];
  bottoms: BodyMatchedProduct[];
  shoes: BodyMatchedProduct[];
  outfitSet: {
    top: BodyMatchedProduct;
    bottom: BodyMatchedProduct;
    shoe: BodyMatchedProduct;
    totalPrice: number;
  };
} {
  const topRec = recommendTopSize(profile);
  const bottomRec = recommendBottomSize(profile);
  const shoeRec = recommendShoeSize(profile);

  // 1. Score Tops (Áo sơ mi, Áo thun, Nỉ & Áo khoác)
  const tops: BodyMatchedProduct[] = GARMENTS.filter(
    (g) =>
      g.category === 'Áo sơ mi' ||
      g.category === 'Áo thun & Nỉ' ||
      g.category === 'Áo khoác'
  )
    .map((g) => {
      const avail = g.sizes;
      const chosenSize = avail.includes(topRec.size)
        ? topRec.size
        : topRec.size === 'XL' && avail.includes('L')
        ? 'L'
        : avail[avail.length - 1];

      const isBoxy =
        g.fitNote.toLowerCase().includes('boxy') ||
        g.fitNote.toLowerCase().includes('rộng') ||
        g.id.includes('hoodie') ||
        g.id.includes('cardigan');
      const isTailored = g.fitNote.toLowerCase().includes('gọn') || g.id.includes('vespera');
      const isCropped = g.fitNote.toLowerCase().includes('lửng');

      let score = 88;
      let fitBadge = 'Cân đối đa dáng';
      let reason = `Phom ${g.colorway} size ${chosenSize} cân đối với ngực ${profile.chestCm}cm.`;

      if (profile.bellyCm >= 88 || profile.topFitPref === 'boxy') {
        if (isBoxy) {
          score = 98;
          fitBadge = 'Che bụng cực tốt · Vai xuôi';
          reason = `Phom suông rộng giúp giấu nhẹm vòng bụng ${profile.bellyCm}cm và không bị căng khuy khi ngồi.`;
        } else if (isCropped) {
          score = 84;
          fitBadge = 'Dáng ngắn hack chân';
          reason = `Áo dáng cropped gọn trên hông — nên chọn size ${chosenSize} để phần gấu áo thoải mái vùng bụng.`;
        }
      } else if (profile.topFitPref === 'clean') {
        if (isTailored || !g.id.includes('hoodie')) {
          score = 97;
          fitBadge = 'Sắc nét · Gọn vai';
          reason = `Cắt cúp đứng phom làm rõ đường vai và tỷ lệ thân trên gọn gàng cho số đo ${profile.chestCm}cm.`;
        }
      } else if (profile.heightCm < 168 && isCropped) {
        score = 97;
        fitBadge = 'Tôn chiều cao';
        reason = `Độ dài ngang hông giúp kéo tỷ lệ đôi chân dài hơn cho chiều cao ${profile.heightCm}cm.`;
      } else {
        score = isBoxy ? 95 : 92;
        fitBadge = 'Phom Studio Relaxed';
        reason = `Nỉ/vải ${g.weight} rũ tự nhiên theo vòng thân ${profile.chestCm}cm, dễ phối nhiều lớp.`;
      }

      return {
        id: g.id,
        zone: 'top' as const,
        zoneLabel: 'ÁO & KHOÁC',
        title: g.name,
        subtitle: g.subtitle,
        price: g.price,
        image: g.cutout.cutoutUrl || g.angles[0].src,
        isCutout: (g.cutout.cutoutUrl || g.angles[0].src).startsWith('/cutouts/'),
        recommendedSize: chosenSize,
        availableSizes: avail,
        matchScore: score,
        fitBadge,
        reason,
        garment: g,
        detailRoute: `/san-pham/${g.id}`,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  // 2. Score Bottoms (Quần theo Eo/Hông + Váy lụa)
  const pantMatches: BodyMatchedProduct[] = PANTS_CATALOG.map((p) => {
    const isNumeric = p.sizes.some((s) => /^\d+$/.test(s));
    const preferred = isNumeric ? bottomRec.numericSize : bottomRec.alphaSize;
    const chosenSize = p.sizes.includes(preferred)
      ? preferred
      : isNumeric
      ? p.sizes[p.sizes.length - 1]
      : p.sizes.includes('L')
      ? 'L'
      : p.sizes[0];

    let score = 89;
    let fitBadge = 'Cân đối Eo & Hông';
    let reason = p.fitSummary;

    if (p.id === 'cargo-charcoal' && (profile.waistCm >= 86 || profile.bellyCm >= 90)) {
      score = 99;
      fitBadge = 'Lưng dây rút · Thoải mái nhất';
      reason = `Cạp chun rút tự do co giãn theo vòng eo ${profile.waistCm}cm và bụng ${profile.bellyCm}cm, không bị cấn lưng quần.`;
    } else if (p.fitTag === profile.bottomFitPref) {
      score = 97;
      fitBadge =
        p.fitTag === 'wide'
          ? 'Ống rộng giấu đùi'
          : p.fitTag === 'highwaist'
          ? 'Cạp cao kéo chân'
          : 'Ống đứng gãy ly';
      reason = `Đúng phom bạn thích cho vòng eo ${profile.waistCm}cm — size ${chosenSize} giữ khoảng hông ${profile.hipCm}cm rất thoáng.`;
    } else if (profile.heightCm < 168 && p.fitTag === 'highwaist') {
      score = 96;
      fitBadge = 'Hack dáng chiều cao';
      reason = `Cạp cao ngang eo tự nhiên ${profile.waistCm}cm giúp ăn gian chiều dài chân rõ rệt cho dáng ${profile.heightCm}cm.`;
    }

    return {
      id: p.id,
      zone: 'bottom' as const,
      zoneLabel: 'QUẦN DÀI',
      title: p.name,
      subtitle: p.subtitle,
      price: p.price,
      image: p.cutoutUrl,
      isCutout: true,
      recommendedSize: chosenSize,
      availableSizes: p.sizes,
      matchScore: score,
      fitBadge,
      reason,
      garment: pantToGarment(p),
      detailRoute: `/lookbook`,
    };
  });

  const skirtMatches: BodyMatchedProduct[] = GARMENTS.filter(
    (g) => g.category === 'Váy & Phụ kiện' && (g.id.includes('gown') || g.id.includes('coat'))
  ).map(
    (g) => {
      const chosenSize = g.sizes.includes(bottomRec.alphaSize)
        ? bottomRec.alphaSize
        : g.sizes[g.sizes.length - 1];
      const fitScore = profile.waistCm <= 78 && profile.hipCm <= 98 ? 94 : 84;
      return {
        id: g.id,
        zone: 'bottom' as const,
        zoneLabel: 'ĐẦM & LỤA',
        title: g.name,
        subtitle: g.subtitle,
        price: g.price,
        image: g.angles[0].src,
        isCutout: g.angles[0].src.startsWith('/cutouts/'),
        recommendedSize: chosenSize,
        availableSizes: g.sizes,
        matchScore: fitScore,
        fitBadge: fitScore >= 90 ? 'Ôm rũ vòng eo gọn' : 'Lụa rũ cắt xéo',
        reason: `Đường cắt xéo tôn vòng eo ${profile.waistCm}cm và hông ${profile.hipCm}cm mềm mại.`,
        garment: g,
        detailRoute: `/san-pham/${g.id}`,
      };
    }
  );

  const bottoms = [...pantMatches, ...skirtMatches].sort((a, b) => b.matchScore - a.matchScore);

  // 3. Score Sneakers (Giày theo Chiều dài + Vòng/bề ngang bàn chân)
  const shoes: BodyMatchedProduct[] = SNEAKERS.map((s) => {
    const exactMatch = s.sizes.includes(shoeRec.size);
    // Find nearest numeric EU size if exact target missing
    const targetNum = parseInt(shoeRec.size, 10);
    const nearest = exactMatch
      ? shoeRec.size
      : s.sizes.reduce((best, curr) =>
          Math.abs(parseInt(curr, 10) - targetNum) < Math.abs(parseInt(best, 10) - targetNum)
            ? curr
            : best
        );

    const isWideFriendly =
      s.id === 'obsidian-runner-pro' || s.id === 'retro-jordan-low' || s.id === 'luka-court-05';
    const isSlimFriendly = s.id === 'minimal-cream-trainer' || s.id === 'emerald-court-mid';

    let score = exactMatch ? 94 : 85;
    let fitBadge = exactMatch ? `Chuẩn chân ${profile.footLengthCm.toFixed(1)}cm` : `Gần nhất EU ${nearest}`;
    let reason = shoeRec.reason;

    if (profile.footWidth === 'wide' && isWideFriendly) {
      score = exactMatch ? 99 : 88;
      fitBadge = 'Mũi rộng · Thoáng mu chân bè';
      reason = `Thân lưới/da mềm kèm form mũi thoáng giúp bàn chân bè ${profile.footLengthCm.toFixed(
        1
      )}cm không bị kích bên hông ở Size ${nearest}.`;
    } else if (profile.footWidth === 'slim' && isSlimFriendly) {
      score = exactMatch ? 98 : 88;
      fitBadge = 'Ôm gọn gót · Bàn chân thon';
      reason = `Lưỡi gà và cổ giày ôm sát mắt cá, giữ chân thon ${profile.footLengthCm.toFixed(
        1
      )}cm không bị tuột gót ở Size ${nearest}.`;
    }

    return {
      id: s.id,
      zone: 'foot' as const,
      zoneLabel: 'GIÀY SNEAKER',
      title: s.name,
      subtitle: s.subtitle,
      price: s.price,
      image: s.cutoutUrl,
      isCutout: true,
      recommendedSize: nearest,
      availableSizes: s.sizes,
      matchScore: score,
      fitBadge,
      reason,
      garment: sneakerToGarment(s),
      detailRoute: `/giay`,
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  const bestTop = tops[0];
  const bestBottom = bottoms[0];
  const bestShoe = shoes[0];

  return {
    tops,
    bottoms,
    shoes,
    outfitSet: {
      top: bestTop,
      bottom: bestBottom,
      shoe: bestShoe,
      totalPrice: bestTop.price + bestBottom.price + bestShoe.price,
    },
  };
}
