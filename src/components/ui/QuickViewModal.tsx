import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Check, ShoppingBag, ArrowUpRight, Ruler } from 'lucide-react';
import { Garment } from '../../types/atelier';
import { formatVND } from '../../data/atelierData';
import { MagneticButton } from '../motion/MagneticButton';
import { useCart } from '../../context/CartContext';
import { useCursor } from '../../context/CursorContext';
import { useLanguage } from '../../context/LanguageContext';
import { useModalScrollLock } from '../../hooks/useLenis';
import { getBaseGarmentId, resolveGarmentVariant } from '../../utils/variantHelper';
import { localizeCatalogText, localizeGarment } from '../../utils/catalogI18n';
import {
  loadSavedBodyProfile,
  recommendBottomSize,
  recommendTopSize,
} from '../../data/bodyFitData';
import { WishlistHeartButton } from './WishlistHeartButton';

interface QuickViewModalProps {
  garment: Garment | null;
  initialLoupe?: boolean;
  onClose: () => void;
}

export function QuickViewModal({ garment, onClose }: QuickViewModalProps) {
  const { addToCart } = useCart();
  const { setCursor, resetCursor } = useCursor();
  const { lang, t } = useLanguage();

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const stageImgRef = useRef<HTMLImageElement>(null);
  useModalScrollLock(Boolean(garment), dialogRef);

  const [selectedAngleIdx, setSelectedAngleIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!garment) return;
    setSelectedAngleIdx(0);
    const matchedIdx =
      garment.colorVariants?.findIndex((v) => v.name === garment.colorway) ?? 0;
    setSelectedVariantIdx(matchedIdx >= 0 ? matchedIdx : 0);
    setSelectedSize(garment.sizes.includes('M') ? 'M' : garment.sizes[0]);
    setAddedFeedback(false);
    requestAnimationFrame(() => closeBtnRef.current?.focus());
  }, [garment]);

  const activeGarment = useMemo(
    () => (garment ? localizeGarment(resolveGarmentVariant(garment, selectedVariantIdx), lang) : null),
    [garment, selectedVariantIdx, lang]
  );

  const savedMyFitSize = useMemo(() => {
    if (!garment) return null;
    const profile = loadSavedBodyProfile();
    if (!profile) return null;
    const isBottom =
      garment.category === 'Quần dài & Short' || garment.category === 'Váy & Phụ kiện';
    if (isBottom) {
      const rec = recommendBottomSize(profile);
      if (garment.sizes.includes(rec.numericSize)) return rec.numericSize;
      if (garment.sizes.includes(rec.alphaSize)) return rec.alphaSize;
      return null;
    }
    const rec = recommendTopSize(profile);
    return garment.sizes.includes(rec.size) ? rec.size : null;
  }, [garment]);

  useEffect(() => {
    if (!garment) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [garment, onClose]);

  const handleAdd = () => {
    if (!activeGarment) return;
    addToCart(activeGarment, selectedSize, true);
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 560);
  };

  const currentAngle = activeGarment
    ? activeGarment.angles[selectedAngleIdx] ?? activeGarment.angles[0]
    : null;

  const modelAngleIdx = activeGarment
    ? activeGarment.angles.findIndex(
        (a) => a.src.includes('/models/') || a.src.includes('/model-')
      )
    : -1;
  const isViewingModel = currentAngle
    ? currentAngle.src.includes('/models/') || currentAngle.src.includes('/model-')
    : false;
  const isTransparentModel = currentAngle
    ? currentAngle.src.includes('/model-') ||
      (currentAngle.src.includes('/models/') && currentAngle.src.endsWith('.png'))
    : false;
  const isCutout = currentAngle ? currentAngle.src.startsWith('/cutouts/') : false;
  const angleCount = activeGarment?.angles.length ?? 0;
  const formattedIndex = String(selectedAngleIdx + 1).padStart(2, '0');
  const formattedTotal = String(angleCount).padStart(2, '0');

  return (
    <AnimatePresence>
      {activeGarment && currentAngle && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center overscroll-contain bg-[#111111]/60 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            data-fly-scope
            data-lenis-prevent
            data-modal-scroll
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[88vh] w-full max-w-5xl grid-cols-1 overflow-y-auto overscroll-contain rounded-3xl border border-[#111111]/15 bg-[#FFFFFF] shadow-2xl md:h-[min(670px,88vh)] md:grid-cols-12 md:overflow-hidden"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              onMouseEnter={() => setCursor('pointer')}
              onMouseLeave={resetCursor}
              aria-label="Đóng cửa sổ xem nhanh"
              className="absolute right-4 top-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/15 bg-[#FFFFFF]/92 text-[#111111] backdrop-blur-sm transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
            >
              <X size={16} strokeWidth={1.5} />
            </button>

            {/* Left: Interactive Gallery Stage */}
            <div data-fly-scope className="flex min-h-0 flex-col border-b border-[#111111]/10 bg-[#FFFFFF] p-3 md:col-span-6 md:border-b-0 md:border-r md:p-4">
              <div className="studio-stage relative aspect-[3/4] min-h-0 w-full flex-1 overflow-hidden rounded-2xl border border-[#111111]/8 md:aspect-auto">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    ref={stageImgRef}
                    key={`${activeGarment.id}-${selectedAngleIdx}-${currentAngle.src}`}
                    src={currentAngle.src}
                    alt={`${activeGarment.name} — ${currentAngle.label}`}
                    initial={{ opacity: 0.22 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.22 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    style={{
                      objectPosition:
                        !isCutout && !isTransparentModel
                          ? currentAngle.objectPosition ?? '50% 20%'
                          : undefined,
                      transform:
                        currentAngle.scale && currentAngle.scale !== 1
                          ? `scale(${currentAngle.scale})`
                          : undefined,
                    }}
                    className={`h-full w-full will-change-transform ${
                      isTransparentModel
                        ? 'object-contain object-top p-2'
                        : isCutout
                        ? 'object-contain p-5'
                        : 'object-cover object-top'
                    }`}
                  />
                </AnimatePresence>

                {/* Top-left floating frosted angle indicator */}
                <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-[#111111]/12 bg-[#FFFFFF]/88 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#111111] backdrop-blur-md">
                  {formattedIndex} / {formattedTotal} · {currentAngle.label}
                </div>

                {/* Top-right on-model / product toggle */}
                {modelAngleIdx >= 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedAngleIdx(isViewingModel ? 0 : modelAngleIdx)}
                    onMouseEnter={() => setCursor('pointer')}
                    onMouseLeave={resetCursor}
                    className={`absolute right-14 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold backdrop-blur-md transition-all active:scale-95 md:right-3 ${
                      isViewingModel
                        ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                        : 'border-[#111111]/15 bg-[#FFFFFF]/92 text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]'
                    }`}
                  >
                    <span>{isViewingModel ? t('Xem ảnh sản phẩm', 'View Product') : t('Xem ảnh mẫu mặc', 'View on Model')}</span>
                  </button>
                )}

                {/* Left/Right glass navigation buttons */}
                {angleCount > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedAngleIdx((prev) => (prev - 1 + angleCount) % angleCount)
                      }
                      onMouseEnter={() => setCursor('pointer')}
                      onMouseLeave={resetCursor}
                      aria-label="Ảnh trước"
                      className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#111111]/12 bg-[#FFFFFF]/85 text-[#111111] backdrop-blur-md transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                    >
                      <ChevronLeft size={16} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedAngleIdx((prev) => (prev + 1) % angleCount)}
                      onMouseEnter={() => setCursor('pointer')}
                      onMouseLeave={resetCursor}
                      aria-label="Ảnh tiếp theo"
                      className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#111111]/12 bg-[#FFFFFF]/85 text-[#111111] backdrop-blur-md transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                    >
                      <ChevronRight size={16} strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {activeGarment.angles.map((angle, idx) => {
                  const active = idx === selectedAngleIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedAngleIdx(idx)}
                      onMouseEnter={() => {
                        setSelectedAngleIdx(idx);
                        setCursor('pointer');
                      }}
                      onMouseLeave={resetCursor}
                      className={`flex-1 truncate rounded-full px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.06em] transition-all active:scale-95 ${
                        active
                          ? 'bg-[#111111] text-[#FFFFFF]'
                          : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#111111]/10 hover:text-[#111111]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')} · {angle.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Product Details */}
            <div
              data-lenis-prevent
              data-modal-scroll
              className="flex min-h-0 flex-col justify-between overscroll-contain p-6 md:col-span-6 md:overflow-y-auto md:p-8"
            >
              <div>
                <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#9E1B24]">
                  <span>{activeGarment.code}</span>
                  <span>·</span>
                  <span>{activeGarment.category}</span>
                  <span>·</span>
                  <span>{activeGarment.drop}</span>
                </div>

                <h2
                  id="quickview-title"
                  className="mt-2 font-display text-2xl font-semibold leading-tight text-[#111111] sm:text-[1.7rem]"
                >
                  {activeGarment.name}
                </h2>
                <p className="mt-1 text-xs text-[#6B6B6A]">{activeGarment.subtitle}</p>

                <p className="mt-3 font-display text-2xl font-bold tabular-nums text-[#111111]">
                  {formatVND(activeGarment.price)}
                </p>

                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#111111]">
                  <span className="h-2 w-2 rounded-full bg-[#111111]" aria-hidden="true" />
                  {t(
                    `Còn hàng · Đủ size (${activeGarment.sizes.join(', ')}) · Giao hỏa tốc 2H`,
                    `In stock · Sizes (${activeGarment.sizes.join(', ')}) · 2H Express Delivery`
                  )}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base">
                  {activeGarment.description}
                </p>

                <div className="mt-4 rounded-2xl border border-[#111111]/10 bg-[#F6F6F5]/75 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9E1B24]">
                    {t('CHI TIẾT CHẤT LIỆU', 'FABRIC & CRAFT DETAILS')}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#111111]">
                    {activeGarment.fabricNote} ({activeGarment.composition})
                  </p>
                </div>

                {/* Color Variant Picker inside QuickView */}
                {garment?.colorVariants && garment.colorVariants.length > 1 && (
                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#111111]">
                        {t('Màu sắc:', 'Color:')} {activeGarment.colorway}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {garment.colorVariants.map((variant, idx) => {
                        const isSel = idx === selectedVariantIdx;
                        return (
                          <button
                            key={variant.name}
                            type="button"
                            onClick={() => {
                              setSelectedVariantIdx(idx);
                              setSelectedAngleIdx(0);
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                              isSel
                                ? 'border-[#111111] bg-[#111111] text-white'
                                : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{ backgroundColor: variant.hex }}
                            />
                            <span>{localizeCatalogText(variant.name, lang)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Size Selector */}
                <div className="mt-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold uppercase tracking-[0.1em] text-[#111111]">
                        {t('Chọn size', 'Select Size')}
                      </span>
                      {savedMyFitSize && (
                        <button
                          type="button"
                          data-testid="quickview-my-fit"
                          onClick={() => setSelectedSize(savedMyFitSize)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold transition-colors active:scale-95 ${
                            selectedSize === savedMyFitSize
                              ? 'border-[#9E1B24]/30 bg-[#9E1B24]/10 text-[#9E1B24]'
                              : 'border-[#111111]/15 bg-[#F4F4F5] text-[#111111] hover:border-[#9E1B24] hover:text-[#9E1B24]'
                          }`}
                        >
                          <Ruler size={10} strokeWidth={2} />
                          <span>{t(`Chuẩn dáng bạn: ${savedMyFitSize}`, `Your Fit: ${savedMyFitSize}`)}</span>
                        </button>
                      )}
                    </div>
                    <span className="text-[#6B6B6A]">{t('Màu:', 'Color:')} {activeGarment.colorway}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeGarment.sizes.map((size) => {
                      const active = selectedSize === size;
                      const isMyFit = savedMyFitSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          onMouseEnter={() => setCursor('pointer')}
                          onMouseLeave={resetCursor}
                          className={`relative min-w-[48px] rounded-xl border px-3.5 py-2 text-xs font-semibold tracking-[0.06em] transition-all active:scale-95 ${
                            active
                              ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                              : isMyFit
                                ? 'border-[#9E1B24]/45 bg-[#9E1B24]/[0.04] text-[#111111] hover:border-[#111111]'
                                : 'border-[#111111]/20 bg-transparent text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          {size}
                          {isMyFit && (
                            <span
                              aria-hidden="true"
                              className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#9E1B24]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11.5px] text-[#6B6B6A]">{activeGarment.fitNote}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-[#111111]/12 pt-4">
                <div className="flex items-center gap-2.5">
                  <MagneticButton variant="dark" onClick={handleAdd} className="flex-1 py-3.5">
                    {addedFeedback ? (
                      <>
                        <Check size={14} strokeWidth={1.75} />
                        <span>{t('Đã thêm vào giỏ hàng', 'Added to Bag')}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={14} strokeWidth={1.5} />
                        <span>{t('Thêm vào giỏ', 'Add to Bag')} — {formatVND(activeGarment.price)}</span>
                      </>
                    )}
                  </MagneticButton>
                  <WishlistHeartButton
                    itemId={getBaseGarmentId(activeGarment.id)}
                    itemName={activeGarment.name}
                    preferredSize={selectedSize}
                    originRef={stageImgRef}
                    size="lg"
                  />
                </div>

                <Link
                  to={`/san-pham/${getBaseGarmentId(activeGarment.id)}`}
                  onClick={onClose}
                  onMouseEnter={() => setCursor('pointer')}
                  onMouseLeave={resetCursor}
                  className="flex w-full items-center justify-center gap-1.5 py-1 text-xs font-medium uppercase tracking-[0.12em] text-[#111111] transition-colors hover:text-[#9E1B24]"
                >
                  <span>{t('Xem trang chi tiết sản phẩm đầy đủ', 'View Full Product Page')}</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
