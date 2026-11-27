import { Garment } from '../types/atelier';

export function getBaseGarmentId(id: string): string {
  return id.split('::')[0];
}

export function resolveGarmentVariant(garment: Garment, variantIdx: number): Garment {
  const variants = garment.colorVariants;
  if (!variants || variants.length === 0) return garment;
  const clamped = Math.max(0, Math.min(variants.length - 1, variantIdx));
  const v = variants[clamped];
  if (!v || clamped === 0) {
    return garment;
  }

  // Keep parent's real on-model look angles (non-garment-cutout or /model-*) so every color variant
  // preserves 2-3 rich hover frames including on-model studio photography.
  const inheritedModelAngles = garment.angles.filter(
    (a) => a.src.includes('/models/') || a.src.includes('/model-') || a.src.startsWith('http')
  );

  const builtAngles =
    v.angles && v.angles.length > 0
      ? v.angles
      : [
          { label: v.name, src: v.cutoutUrl, objectPosition: '50% 50%' },
          ...inheritedModelAngles.slice(0, 2),
          ...(v.sideCutoutUrl
            ? [{ label: 'Góc nghiêng 3/4', src: v.sideCutoutUrl, objectPosition: '50% 50%' }]
            : []),
        ];

  return {
    ...garment,
    id: `${getBaseGarmentId(garment.id)}::${v.name}`,
    colorway: v.name,
    cutout: {
      cutoutUrl: v.cutoutUrl,
      sideCutoutUrl: v.sideCutoutUrl ?? garment.cutout.sideCutoutUrl,
    },
    angles: builtAngles,
  };
}
