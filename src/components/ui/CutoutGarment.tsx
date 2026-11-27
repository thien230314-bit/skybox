import React from 'react';

export type GarmentSilhouette =
  | 'sweatshirt'
  | 'hoodie'
  | 'blazer'
  | 'trench'
  | 'cardigan'
  | 'zipjacket'
  | 'pants';

export interface CutoutGarmentStyle {
  /** Path to real front-facing transparent studio cutout PNG in /cutouts/ */
  cutoutUrl: string;
  /** Optional path to real 3/4 side-profile studio cutout PNG in /cutouts/ */
  sideCutoutUrl?: string;
  silhouette?: GarmentSilhouette;
  primaryColor?: string;
}

interface CutoutGarmentProps {
  styleConfig: CutoutGarmentStyle;
  alt?: string;
  showHanger?: boolean;
  /**
   * 0 = full front-facing (when cursor hovers/selects the garment)
   * 1 = uniform 3/4 side-profile hanging cleanly on the rack/clothesline
   */
  sideTilt?: number;
  /**
   * Force true uniform 1-direction 3D shop-rack perspective for all garments.
   * Rest state tilts evenly sideways (-48deg); hover springs smoothly horizontal/front (0deg).
   */
  uniformRackMode?: boolean;
  /** Optional active front image override (e.g. during hover multi-photo cycling) */
  overrideUrl?: string;
  className?: string;
}

/**
 * Renders normalized 880x1120 transparent studio photographs of hanging garments
 * with every chrome hook aligned plumb to the rail center. Side-profile cutouts
 * (`-side.png`) hang in a steep 3/4 store-rack silhouette at rest and cross-fade
 * cleanly to front view when hovered.
 */
export const CutoutGarment: React.FC<CutoutGarmentProps> = ({
  styleConfig,
  alt = 'Thiết kế Skybox',
  sideTilt = 0,
  uniformRackMode = false,
  overrideUrl,
  className = '',
}) => {
  const t = Math.max(0, Math.min(1, sideTilt));
  const isSideView = t > 0.35;

  const derivedSideUrl = uniformRackMode
    ? undefined
    : styleConfig.sideCutoutUrl ??
      (/\/cutouts\/garment-\d{2}\.png$/.test(styleConfig.cutoutUrl)
        ? styleConfig.cutoutUrl.replace(/\.png$/, '-side.png')
        : undefined);

  const hasRealSidePhoto = !uniformRackMode && Boolean(derivedSideUrl);

  const rotateY = hasRealSidePhoto ? t * -24 : t * -48;
  const scaleX = hasRealSidePhoto ? 1 - t * 0.14 : 1 - t * 0.24;
  const rotateZ = t * -1.2;

  return (
    <div
      className={`relative select-none ${className}`}
      style={{
        perspective: '980px',
        filter: isSideView
          ? 'drop-shadow(-12px 10px 10px rgba(17, 17, 17, 0.22))'
          : 'drop-shadow(0px 22px 28px rgba(17, 17, 17, 0.30))',
      }}
    >
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateY(${rotateY}deg) scaleX(${scaleX}) rotateZ(${rotateZ}deg)`,
          transformOrigin: '50% 4%',
          transition: 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative aspect-[880/1120] w-full will-change-transform"
      >
        {hasRealSidePhoto && derivedSideUrl && (
          <img
            src={derivedSideUrl}
            alt={`${alt} — góc nghiêng`}
            decoding="async"
            draggable={false}
            style={{
              opacity: isSideView ? 1 : 0,
              transition: 'opacity 180ms ease',
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          />
        )}

        <img
          src={overrideUrl ?? styleConfig.cutoutUrl}
          alt={alt}
          decoding="async"
          draggable={false}
          style={{
            opacity: hasRealSidePhoto ? (isSideView ? 0 : 1) : 1,
            transition: 'opacity 180ms ease',
          }}
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
    </div>
  );
};
