import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useCursor } from '../../context/CursorContext';
import { useIsDesktopPointer } from '../../hooks/useMediaQuery';

interface FabricLoupeProps {
  src: string;
  alt: string;
  active: boolean;
  zoom?: number;
  lensSize?: number;
  objectPosition?: string;
  imageScale?: number;
  fabricLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Tactile 2.2x Magnifying Lens.
 * Uses a GPU-composited mirrored <img> inside a 140px circular viewport so
 * magnification matches exact object-cover coordinates with zero aspect distortion.
 */
export function FabricLoupe({
  src,
  alt,
  active,
  zoom = 2.2,
  lensSize = 140,
  objectPosition = '50% 25%',
  imageScale = 1,
  fabricLabel,
  className = '',
  children,
}: FabricLoupeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktopPointer();
  const { setCursor, resetCursor } = useCursor();

  const [hovered, setHovered] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0, w: 0, h: 0 });

  const canMagnify = active && isDesktop;

  useEffect(() => {
    if (!canMagnify && hovered) {
      setHovered(false);
      resetCursor();
    }
  }, [canMagnify, hovered, resetCursor]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canMagnify || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        w: rect.width,
        h: rect.height,
      });
    },
    [canMagnify]
  );

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canMagnify || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setCoords({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        w: rect.width,
        h: rect.height,
      });
      setHovered(true);
      setCursor('hidden');
    },
    [canMagnify, setCursor]
  );

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    resetCursor();
  }, [resetCursor]);

  const radius = lensSize / 2;
  const effectiveZoom = zoom * imageScale;
  const isCutout =
    src.startsWith('/cutouts/') || (src.includes('/models/') && src.endsWith('.png'));

  // Position of the zoomed image inside the lens so the pixel at (coords.x, coords.y) lands at (radius, radius)
  const imgOffsetX = radius - coords.x * zoom;
  const imgOffsetY = radius - coords.y * zoom;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden select-none ${canMagnify ? 'cursor-zoom-in' : ''} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          objectPosition,
          transform: imageScale !== 1 ? `scale(${imageScale})` : undefined,
        }}
        className={`h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
          isCutout ? 'object-contain p-6 drop-shadow-[0_18px_24px_rgba(17, 17, 17,0.18)]' : 'object-cover'
        }`}
      />

      {children}

      {canMagnify && hovered && coords.w > 0 && (
        <div
          aria-hidden="true"
          style={{
            width: lensSize,
            height: lensSize,
            transform: `translate3d(${coords.x - radius}px, ${coords.y - radius}px, 0)`,
          }}
          className="pointer-events-none absolute left-0 top-0 z-30 will-change-transform"
        >
          {/* Magnifying glass aperture */}
          <div className="relative h-full w-full overflow-hidden rounded-full border border-[#141413]/55 bg-[#EAE5DC] shadow-[0_12px_36px_rgba(20,20,19,0.22)] ring-1 ring-[#F7F5F0]/70">
            <img
              src={src}
              alt=""
              draggable={false}
              style={{
                width: coords.w,
                height: coords.h,
                maxWidth: 'none',
                objectPosition,
                transformOrigin: '0 0',
                transform: `translate3d(${imgOffsetX}px, ${imgOffsetY}px, 0) scale(${effectiveZoom})`,
              }}
              className={`pointer-events-none absolute left-0 top-0 will-change-transform ${
                isCutout ? 'object-contain p-6' : 'object-cover'
              }`}
            />
            {/* Delicate optical glass specular highlight + hairline ticks */}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.22),transparent_55%)]" />
            <div className="pointer-events-none absolute left-1/2 top-1.5 h-2 w-[1px] -translate-x-1/2 bg-[#F7F5F0]/70" />
            <div className="pointer-events-none absolute bottom-1.5 left-1/2 h-2 w-[1px] -translate-x-1/2 bg-[#F7F5F0]/70" />
            <div className="pointer-events-none absolute left-1.5 top-1/2 h-[1px] w-2 -translate-y-1/2 bg-[#F7F5F0]/70" />
            <div className="pointer-events-none absolute right-1.5 top-1/2 h-[1px] w-2 -translate-y-1/2 bg-[#F7F5F0]/70" />
          </div>

          {/* Micro fabric readout pill */}
          <div className="mt-2 flex justify-center">
            <span className="whitespace-nowrap rounded-full border border-[#141413]/20 bg-[#F7F5F0]/92 px-2.5 py-0.5 font-sans text-[9px] uppercase tracking-[0.18em] text-[#141413] backdrop-blur-sm">
              {zoom.toFixed(1)}× {fabricLabel ? `· ${fabricLabel}` : 'WEAVE'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
