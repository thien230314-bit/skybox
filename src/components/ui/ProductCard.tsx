import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Eye, Heart } from 'lucide-react';
import { Garment } from '../../types/atelier';
import { formatVND } from '../../data/atelierData';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useIsDesktopPointer } from '../../hooks/useMediaQuery';
import { getBaseGarmentId, resolveGarmentVariant } from '../../utils/variantHelper';
import { localizeCatalogText, localizeGarment } from '../../utils/catalogI18n';
import { useLanguage } from '../../context/LanguageContext';

interface ProductCardProps {
  garment: Garment;
  onQuickView: (garment: Garment, enableLoupe?: boolean) => void;
  preferModelView?: boolean;
  preferWomensView?: boolean;
}

export const ProductCard = React.memo(function ProductCard({
  garment,
  onQuickView,
  preferModelView = false,
  preferWomensView = false,
}: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const { isWished, toggleWishlist } = useWishlist();
  const { lang, t } = useLanguage();
  const isDesktop = useIsDesktopPointer();

  const [hovered, setHovered] = useState(false);
  const [angleIndex, setAngleIndex] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 50 });
  const [justAdded, setJustAdded] = useState(false);

  const activeGarment = useMemo(
    () => localizeGarment(resolveGarmentVariant(garment, variantIdx), lang),
    [garment, variantIdx, lang]
  );

  const baseId = getBaseGarmentId(garment.id);
  const wished = isWished(baseId);
  const playFrames = useMemo(() => {
    const srcAngles =
      preferWomensView && activeGarment.womensModelAngles?.length
        ? activeGarment.womensModelAngles
        : activeGarment.angles;
    return srcAngles.slice(0, 3);
  }, [activeGarment, preferWomensView]);
  const angleCount = playFrames.length;
  const firstModelIdx = useMemo(
    () =>
      playFrames.findIndex(
        (a) => a.src.includes('/models/') || a.src.includes('/model-') || a.src.startsWith('http')
      ),
    [playFrames]
  );
  const hasModelPhoto = firstModelIdx >= 0;
  const restingAngleIndex = preferModelView && firstModelIdx >= 0 ? firstModelIdx : 0;
  const displayedAngleIndex = hovered ? angleIndex : restingAngleIndex;

  useEffect(() => {
    setAngleIndex(restingAngleIndex);
  }, [restingAngleIndex, variantIdx]);

  // Hover auto-play: hovering smoothly cycles through 2-3 photos of the hovered product
  useEffect(() => {
    if (!hovered || angleCount <= 1) return;
    const kick = window.setTimeout(() => {
      setAngleIndex((prev) => (prev + 1) % angleCount);
    }, 200);
    const loop = window.setInterval(() => {
      setAngleIndex((prev) => (prev + 1) % angleCount);
    }, 950);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(loop);
    };
  }, [hovered, angleCount]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktop || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(0.999, (e.clientY - rect.top) / rect.height));
    setSheenPos({ x: relX * 100, y: relY * 100 });
  };

  const handleQuickAdd = (size: string) => {
    addToCart(activeGarment, size, false, cardRef.current);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col"
    >
      {/* Curved Studio Spotlight 3:4 Card */}
      <div
        ref={cardRef}
        data-fly-scope
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setAngleIndex(restingAngleIndex);
        }}
        className="studio-stage relative aspect-[3/4] w-full overflow-hidden rounded-2xl ring-1 ring-black/[0.06] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_36px_rgba(17,17,17,0.1)]"
      >
        {/* Top-Left Studio Micro Badges (Tag + Gender/Unisex + GSM Weight) */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 flex flex-wrap items-center gap-1">
          {activeGarment.tag && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.06em] shadow-2xs ${
                activeGarment.tag === 'BÁN CHẠY'
                  ? 'bg-[#111111] text-white'
                  : activeGarment.tag === 'MỚI VỀ'
                  ? 'bg-[#9E1B24] text-white'
                  : 'bg-white/92 text-[#111111] ring-1 ring-black/8'
              }`}
            >
              {activeGarment.tag === 'BÁN CHẠY'
                ? t('BÁN CHẠY', 'BESTSELLER')
                : activeGarment.tag === 'MỚI VỀ'
                ? t('MỚI VỀ', 'NEW IN')
                : activeGarment.tag === 'GIỚI HẠN'
                ? t('GIỚI HẠN', 'LIMITED')
                : activeGarment.tag}
            </span>
          )}
          {activeGarment.gender && (
            <span
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold shadow-2xs ring-1 backdrop-blur-sm ${
                activeGarment.gender === 'unisex'
                  ? 'bg-[#111111]/88 text-white ring-[#111111]/20'
                  : activeGarment.gender === 'nu'
                  ? 'bg-[#FFF5F6]/95 text-[#9E1B24] ring-[#9E1B24]/20'
                  : 'bg-white/92 text-[#52525B] ring-black/8'
              }`}
            >
              {activeGarment.gender === 'unisex'
                ? t('Nam & Nữ', 'Unisex')
                : activeGarment.gender === 'nu'
                ? t('Nữ', 'Women')
                : t('Nam', 'Men')}
            </span>
          )}
          {activeGarment.weight && (
            <span className="hidden rounded-full bg-white/88 px-2 py-0.5 text-[9.5px] font-semibold text-[#52525B] ring-1 ring-black/6 backdrop-blur-sm sm:inline-block">
              {activeGarment.weight}
            </span>
          )}
        </div>

        {/* Top-Right Floating Frosted Wishlist Heart Pill */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(baseId, cardRef.current, activeGarment.sizes.includes('L') ? 'L' : activeGarment.sizes[0]);
          }}
          aria-label={wished ? `Bỏ lưu ${activeGarment.name}` : `Lưu yêu thích ${activeGarment.name}`}
          className={`absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all active:scale-90 ${
            wished
              ? 'border-[#9E1B24]/25 bg-white text-[#9E1B24] shadow-sm dark:bg-[#16161C]'
              : 'border-black/8 bg-white/85 text-[#52525B] opacity-90 hover:bg-white hover:text-[#9E1B24] hover:opacity-100 dark:border-white/15 dark:bg-[#16161C]/85 dark:text-white'
          }`}
        >
          <Heart
            size={13.5}
            strokeWidth={1.8}
            className={wished ? 'fill-[#9E1B24] text-[#9E1B24]' : ''}
          />
        </button>

        <Link
          to={`/san-pham/${baseId}`}
          aria-label={`Xem chi tiết ${activeGarment.name}`}
          className="relative block h-full w-full"
        >
          {playFrames.map((angle, idx) => {
            const isCurrent = idx === displayedAngleIndex;
            const isCutout = angle.src.startsWith('/cutouts/');
            const isTransparentModel =
              angle.src.includes('/model-') ||
              (angle.src.includes('/models/') && angle.src.endsWith('.png'));
            const isFullPhotoModel =
              angle.src.includes('/models/m_') || angle.src.startsWith('http');
            return (
              <img
                key={`${activeGarment.id}-${idx}-${angle.src}`}
                src={angle.src}
                alt={idx === 0 ? activeGarment.name : `${activeGarment.name} — ${angle.label}`}
                loading={idx === 0 ? 'lazy' : 'eager'}
                decoding="async"
                className={`absolute inset-0 h-full w-full transition-opacity duration-300 will-change-transform ${
                  isTransparentModel
                    ? 'object-contain object-top p-2'
                    : isFullPhotoModel
                    ? 'object-cover object-top'
                    : isCutout
                    ? 'object-contain p-5 drop-shadow-[0_14px_20px_rgba(17,17,17,0.12)]'
                    : 'object-cover object-top'
                } ${isCurrent ? 'opacity-100' : 'opacity-0'}`}
              />
            );
          })}

          {hovered && isDesktop && (
            <span
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle 150px at ${sheenPos.x}% ${sheenPos.y}%, rgba(255,255,255,0.22), transparent 72%)`,
              }}
              className="pointer-events-none absolute inset-0 z-[5] mix-blend-soft-light"
            />
          )}
        </Link>

        {/* Bottom-Left Subtle Model Look Indicator when idle / Frame index when hovered */}
        {hasModelPhoto && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-2.5 z-10 inline-flex items-center rounded-full border border-black/8 bg-white/90 px-2.5 py-0.5 text-[9.5px] font-semibold text-[#111111] shadow-2xs backdrop-blur-md transition-all duration-200 dark:border-white/15 dark:bg-[#16161C]/90 dark:text-[#F4F4F5] ${
              hovered ? 'bottom-15 md:opacity-100' : 'bottom-2.5 opacity-90'
            }`}
          >
            <span>
              {hovered
                ? `0${displayedAngleIndex + 1}/0${angleCount} · ${playFrames[displayedAngleIndex]?.label ?? t('Ảnh', 'Photo')}`
                : preferModelView
                ? t('Đang xem mẫu mặc', 'On Model')
                : t('Có ảnh mẫu mặc', 'Model look')}
            </span>
          </div>
        )}

        {/* Bottom Angle Scrub Bar */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1.5 left-4 right-4 z-10 grid gap-1 transition-opacity duration-200 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ gridTemplateColumns: `repeat(${Math.max(1, angleCount)}, minmax(0, 1fr))` }}
        >
          {playFrames.map((_, idx) => (
            <span
              key={idx}
              className={`h-[2.5px] rounded-full transition-colors ${
                idx === displayedAngleIndex ? 'bg-[#111111]' : 'bg-[#111111]/18'
              }`}
            />
          ))}
        </div>

        {/* Hover Quick-Size Bar */}
        <div
          className={`hidden md:flex items-center justify-between gap-2 rounded-xl border border-[#111111]/10 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md transition-all duration-200 ${
            hovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0 pointer-events-none'
          } absolute bottom-3 left-2.5 right-2.5 z-20`}
        >
          {justAdded ? (
            <span className="mx-auto inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9E1B24]">
              <Check size={12} /> {t('Đã thêm vào giỏ', 'Added')} ({activeGarment.colorway})
            </span>
          ) : (
            <>
              <span className="text-[10px] font-medium text-[#6B7280]">{t('Thêm nhanh:', 'Quick add:')}</span>
              <div className="flex flex-wrap items-center gap-1">
                {activeGarment.sizes.slice(0, 6).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleQuickAdd(size);
                    }}
                    className="rounded-lg px-1.5 py-0.5 text-[10.5px] font-semibold text-[#111111] transition-all hover:bg-[#111111] hover:text-white active:scale-95"
                  >
                    {size === 'ONE SIZE' ? 'OS' : size}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Product Info + Color Variant Swatches */}
      <div className="pt-3">
        {/* Category + Color Swatches Row */}
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {garment.colorVariants && garment.colorVariants.length > 1 ? (
            <div className="flex items-center gap-1.5 min-w-0" role="group" aria-label="Chọn màu sắc">
              {garment.colorVariants.map((variant, idx) => {
                const selected = idx === variantIdx;
                return (
                  <button
                    key={variant.name}
                    type="button"
                    title={localizeCatalogText(variant.name, lang)}
                    aria-label={localizeCatalogText(variant.name, lang)}
                    aria-pressed={selected}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setVariantIdx(idx);
                      setAngleIndex(0);
                    }}
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-transform active:scale-90 ${
                      selected
                        ? 'scale-110 border-[#111111] ring-1 ring-[#111111] ring-offset-1'
                        : 'border-[#111111]/20 hover:scale-110'
                    }`}
                  >
                    <span
                      className="block h-3 w-3 rounded-full"
                      style={{ backgroundColor: variant.hex }}
                    />
                  </button>
                );
              })}
              <span className="ml-0.5 truncate text-[10.5px] text-[#6B7280]">
                {activeGarment.colorway}
              </span>
            </div>
          ) : (
            <span className="truncate text-[10.5px] font-medium text-[#6B7280]">
              {activeGarment.category} · {activeGarment.colorway}
            </span>
          )}

          <button
            type="button"
            onClick={() => onQuickView(activeGarment, false)}
            aria-label={`Xem nhanh ${activeGarment.name}`}
            title="Xem nhanh sản phẩm"
            className="shrink-0 rounded-full p-1 text-[#6B7280] transition-colors hover:bg-[#F4F4F5] hover:text-[#111111]"
          >
            <Eye size={13.5} strokeWidth={1.6} />
          </button>
        </div>

        <Link
          to={`/san-pham/${baseId}`}
          className="line-clamp-1 block text-[13.5px] font-bold text-[#111111] transition-colors hover:text-[#9E1B24]"
        >
          {activeGarment.name}
        </Link>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs text-[#6B7280]">
          <span className="font-bold tabular-nums text-[#111111]">
            {formatVND(activeGarment.price)}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-medium text-[#111111]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" aria-hidden="true" />
            {t('Còn hàng', 'In stock')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleQuickAdd(activeGarment.sizes[1] ?? activeGarment.sizes[0])}
          className="mt-2.5 flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#111111]/15 py-2 text-xs font-semibold text-[#111111] transition-all active:scale-[0.97] active:bg-[#111111] active:text-white md:hidden"
        >
          {justAdded
            ? t('✓ Đã thêm vào giỏ', '✓ Added to Bag')
            : `${t('+ Thêm nhanh', '+ Quick add')} (${activeGarment.sizes[1] ?? activeGarment.sizes[0]})`}
        </button>
      </div>
    </motion.article>
  );
});
