import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Zap,
  Truck,
  RefreshCw,
  ShieldCheck,
  Ruler,
  Plus,
  Minus,
  Heart,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { GARMENTS, formatVND } from '../data/atelierData';
import { Garment } from '../types/atelier';
import { ProductCard } from '../components/ui/ProductCard';
import { MagneticButton } from '../components/motion/MagneticButton';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCursor } from '../context/CursorContext';
import { useLanguage } from '../context/LanguageContext';
import { getBaseGarmentId, resolveGarmentVariant } from '../utils/variantHelper';
import { localizeCatalogText, localizeGarment } from '../utils/catalogI18n';
import {
  DEFAULT_BODY_PROFILE,
  estimateMeasurementsFromHeightWeight,
  loadSavedBodyProfile,
  recommendBottomSize,
  recommendTopSize,
  saveBodyProfile,
} from '../data/bodyFitData';

interface ProductDetailPageProps {
  onQuickView: (garment: Garment) => void;
}

const SIZE_CHART = [
  { size: 'XS', height: '152 – 160 cm', weight: '42 – 48 kg', bust: '78 – 82 cm' },
  { size: 'S', height: '158 – 165 cm', weight: '48 – 54 kg', bust: '83 – 87 cm' },
  { size: 'M', height: '163 – 170 cm', weight: '54 – 61 kg', bust: '88 – 92 cm' },
  { size: 'L', height: '168 – 176 cm', weight: '61 – 70 kg', bust: '93 – 98 cm' },
  { size: 'XL', height: '175 – 188 cm', weight: '70 – 92 kg', bust: '99 – 108 cm' },
];

export function ProductDetailPage({ onQuickView }: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWished, toggleWishlist } = useWishlist();
  const { setCursor, resetCursor } = useCursor();
  const { lang, t } = useLanguage();

  const baseId = id ? getBaseGarmentId(id) : '';
  const garment = GARMENTS.find((g) => g.id === baseId);
  const wished = garment ? isWished(garment.id) : false;

  const [angleIdx, setAngleIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showQuickFit, setShowQuickFit] = useState(false);
  const [fitHeight, setFitHeight] = useState(
    () => loadSavedBodyProfile()?.heightCm ?? DEFAULT_BODY_PROFILE.heightCm
  );
  const [fitWeight, setFitWeight] = useState(
    () => loadSavedBodyProfile()?.weightKg ?? DEFAULT_BODY_PROFILE.weightKg
  );
  const [showStickyMobileBar, setShowStickyMobileBar] = useState(false);
  const buyActionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowStickyMobileBar(false);
  }, [garment?.id]);

  useEffect(() => {
    document.documentElement.dataset.stickyBuyBar = showStickyMobileBar ? '1' : '0';
    return () => {
      delete document.documentElement.dataset.stickyBuyBar;
    };
  }, [showStickyMobileBar]);

  useEffect(() => {
    const target = buyActionsRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyMobileBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [garment?.id]);

  useEffect(() => {
    if (!garment) return;
    setAngleIdx(0);
    setVariantIdx(0);
    setSelectedSize(garment.sizes.includes('M') ? 'M' : garment.sizes[0]);
    setQuantity(1);
    setShowSizeGuide(false);
    try {
      const raw = localStorage.getItem('aurelia-recent-ids');
      const prev: string[] = raw ? JSON.parse(raw) : [];
      const next = [garment.id, ...prev.filter((item) => item !== garment.id)].slice(0, 6);
      localStorage.setItem('aurelia-recent-ids', JSON.stringify(next));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [garment]);

  const isBottomGarment =
    garment?.category === 'Quần dài & Short' || garment?.category === 'Váy & Phụ kiện';
  const liveFitRec = useMemo(() => {
    const estimated = estimateMeasurementsFromHeightWeight(fitHeight, fitWeight, 'balanced');
    const baseProfile = {
      ...(loadSavedBodyProfile() ?? DEFAULT_BODY_PROFILE),
      heightCm: fitHeight,
      weightKg: fitWeight,
      ...estimated,
    };
    if (isBottomGarment) {
      const bottomRec = recommendBottomSize(baseProfile);
      const usesAlpha = garment?.sizes.includes('M') || garment?.sizes.includes('L');
      return {
        size: usesAlpha ? bottomRec.alphaSize : bottomRec.numericSize,
        reason: bottomRec.reason,
      };
    }
    const topRec = recommendTopSize(baseProfile);
    return { size: topRec.size, reason: topRec.reason };
  }, [fitHeight, fitWeight, isBottomGarment, garment]);

  const applyQuickFit = () => {
    if (!garment) return;
    const target = garment.sizes.includes(liveFitRec.size)
      ? liveFitRec.size
      : garment.sizes[Math.min(1, garment.sizes.length - 1)];
    setSelectedSize(target);
    const base = loadSavedBodyProfile() ?? DEFAULT_BODY_PROFILE;
    saveBodyProfile({ ...base, heightCm: fitHeight, weightKg: fitWeight });
  };

  const activeGarment = useMemo(
    () => (garment ? localizeGarment(resolveGarmentVariant(garment, variantIdx), lang) : null),
    [garment, variantIdx, lang]
  );

  const genderBadgeLabel =
    garment?.gender === 'unisex'
      ? t('Nam & Nữ đều mặc được', 'Unisex Fit')
      : garment?.gender === 'nu'
      ? t('Thiết kế Nữ', "Women's Fit")
      : t('Thiết kế Nam', "Men's Fit");
  const myFitSize = useMemo(() => {
    if (!garment) return null;
    return garment.sizes.includes(liveFitRec.size) ? liveFitRec.size : null;
  }, [garment, liveFitRec.size]);

  const recentlyViewed = useMemo(() => {
    if (!garment) return [];
    try {
      const raw = localStorage.getItem('aurelia-recent-ids');
      const ids: string[] = raw ? JSON.parse(raw) : [];
      return ids
        .filter((itemId) => itemId !== garment.id)
        .map((itemId) => GARMENTS.find((g) => g.id === itemId))
        .filter((g): g is Garment => Boolean(g))
        .slice(0, 6);
    } catch {
      return [];
    }
  }, [garment]);

  const rackHref = `/gia-treo${garment?.rackGroup ? `?ke=${encodeURIComponent(garment.rackGroup)}` : ''}`;

  if (!garment || !activeGarment) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 pt-28 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold">
          {t('Không tìm thấy thiết kế này', 'Design Not Found')}
        </h1>
        <Link
          to="/gia-treo"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF]"
        >
          {t('Quay lại giá treo cửa hàng', 'Back to Store Racks')}
        </Link>
      </div>
    );
  }

  const currentAngle = activeGarment.angles[angleIdx] ?? activeGarment.angles[0];
  const angleCount = activeGarment.angles.length;
  const modelAngleIdx = activeGarment.angles.findIndex(
    (a) => a.src.includes('/models/') || a.src.includes('/model-')
  );
  const isViewingModel =
    currentAngle.src.includes('/models/') || currentAngle.src.includes('/model-');
  const isHeroTransparentModel =
    currentAngle.src.includes('/model-') ||
    (currentAngle.src.includes('/models/') && currentAngle.src.endsWith('.png'));
  const isHeroCutout = currentAngle.src.startsWith('/cutouts/');
  const formattedAngleIdx = String(angleIdx + 1).padStart(2, '0');
  const formattedAngleTotal = String(angleCount).padStart(2, '0');

  const related = GARMENTS.filter((g) => g.id !== garment.id)
    .sort((a, b) => (a.category === garment.category ? -1 : b.category === garment.category ? 1 : 0))
    .slice(0, 4);

  const handleAddMultiple = (goCheckout: boolean) => {
    for (let i = 0; i < quantity; i++) {
      addToCart(
        activeGarment,
        selectedSize,
        !goCheckout && i === quantity - 1,
        null,
        undefined,
        goCheckout
      );
    }
    if (goCheckout) {
      navigate('/thanh-toan');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-24 pt-[76px] md:pt-[92px]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs text-[#6B6B6A]">
          <Link to="/" className="hover:text-[#111111]">{t('Trang chủ', 'Home')}</Link>
          <ChevronRight size={13} />
          <Link to="/gia-treo" className="hover:text-[#111111]">{t('Giá treo cửa hàng', 'Store Racks')}</Link>
          <ChevronRight size={13} />
          <Link
            to={rackHref}
            className="hover:text-[#111111]"
          >
            {activeGarment.category}
          </Link>
          <ChevronRight size={13} />
          <span className="font-medium text-[#111111]">{activeGarment.name}</span>
        </nav>

        {/* Main 2-Column Product Layout (Side-by-side from md: 768px) */}
        <div data-fly-scope className="grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-14">
          {/* Left: Modern Curved Gallery Stage */}
          <div className="md:col-span-6 lg:col-span-7">
            <div className="studio-stage relative aspect-[3/4] max-h-[560px] w-full overflow-hidden rounded-3xl border border-[#111111]/10 md:max-h-[640px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`${activeGarment.id}-${angleIdx}-${currentAngle.src}`}
                  src={currentAngle.src}
                  alt={`${activeGarment.name} — ${currentAngle.label}`}
                  initial={{ opacity: 0.22 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.22 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  style={{
                    objectPosition:
                      !isHeroCutout && !isHeroTransparentModel
                        ? currentAngle.objectPosition ?? '50% 20%'
                        : undefined,
                    transform:
                      currentAngle.scale && currentAngle.scale !== 1
                        ? `scale(${currentAngle.scale})`
                        : undefined,
                  }}
                  className={`h-full w-full will-change-transform ${
                    isHeroTransparentModel
                      ? 'object-contain object-top p-3'
                      : isHeroCutout
                      ? 'object-contain p-6 sm:p-8'
                      : 'object-cover object-top'
                  }`}
                />
              </AnimatePresence>

              {/* Top-left frosted pill */}
              <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-full border border-[#111111]/12 bg-[#FFFFFF]/88 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#111111] backdrop-blur-md">
                {formattedAngleIdx} / {formattedAngleTotal} · {currentAngle.label}
              </div>

              {/* Top-right model toggle pill */}
              {modelAngleIdx >= 0 && (
                <button
                  type="button"
                  onClick={() => setAngleIdx(isViewingModel ? 0 : modelAngleIdx)}
                  onMouseEnter={() => setCursor('pointer')}
                  onMouseLeave={resetCursor}
                  className={`absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold backdrop-blur-md transition-all active:scale-95 ${
                    isViewingModel
                      ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                      : 'border-[#111111]/15 bg-[#FFFFFF]/92 text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]'
                  }`}
                >
                  <span>{isViewingModel ? t('Xem ảnh sản phẩm', 'View Product') : t('Xem ảnh người mẫu mặc', 'View on Model')}</span>
                </button>
              )}

              {/* Left/Right glass arrow buttons */}
              {angleCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setAngleIdx((prev) => (prev - 1 + angleCount) % angleCount)}
                    onMouseEnter={() => setCursor('pointer')}
                    onMouseLeave={resetCursor}
                    aria-label="Góc ảnh trước"
                    className="absolute left-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#111111]/12 bg-[#FFFFFF]/85 text-[#111111] backdrop-blur-md transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                  >
                    <ChevronLeft size={18} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAngleIdx((prev) => (prev + 1) % angleCount)}
                    onMouseEnter={() => setCursor('pointer')}
                    onMouseLeave={resetCursor}
                    aria-label="Góc ảnh tiếp theo"
                    className="absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#111111]/12 bg-[#FFFFFF]/85 text-[#111111] backdrop-blur-md transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                  >
                    <ChevronRight size={18} strokeWidth={1.75} />
                  </button>
                </>
              )}
            </div>

            {/* 4-Angle Thumbnail Selector */}
            <div className="mt-3 grid grid-cols-4 gap-3">
              {activeGarment.angles.map((angle, idx) => {
                const active = idx === angleIdx;
                const isTransparentModel =
                  angle.src.includes('/model-') ||
                  (angle.src.includes('/models/') && angle.src.endsWith('.png'));
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAngleIdx(idx)}
                    onMouseEnter={() => {
                      setAngleIdx(idx);
                      setCursor('pointer');
                    }}
                    onMouseLeave={resetCursor}
                    className={`group relative aspect-[3/4] overflow-hidden rounded-2xl border transition-all active:scale-95 ${
                      active
                        ? 'border-[#111111] ring-1 ring-[#111111]'
                        : 'border-[#111111]/12 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={angle.src}
                      alt={angle.label}
                      className={`h-full w-full ${
                        isTransparentModel
                          ? 'bg-[#F5F5F4] object-contain object-top p-1.5'
                          : angle.src.startsWith('/cutouts/')
                          ? 'bg-[#F5F5F4] object-contain p-2'
                          : 'object-cover object-top'
                      }`}
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-[#111111]/75 py-1 text-center text-[10px] font-medium text-[#FFFFFF]">
                      {angle.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky Purchase Panel */}
          <div className="md:col-span-6 md:sticky md:top-24 md:self-start lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
              <span className="text-[#9E1B24]">{garment.code}</span>
              <span className="text-[#6B6B6A]">·</span>
              <span className="rounded-full border border-[#111111]/15 bg-[#F4F4F5] px-2.5 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-[#111111]">
                {genderBadgeLabel}
              </span>
              {garment.tag && (
                <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] text-[#FFFFFF]">
                  {garment.tag}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-[#111111] sm:text-4xl">
              {activeGarment.name}
            </h1>
            <p className="mt-1.5 text-sm text-[#6B6B6A]">{activeGarment.subtitle}</p>

            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
              <p className="font-display text-3xl font-bold tabular-nums text-[#111111]">
                {formatVND(activeGarment.price)}
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/15 bg-[#F4F4F5] px-3 py-1 text-xs font-semibold text-[#111111]">
                <span className="h-2 w-2 rounded-full bg-[#111111]" aria-hidden="true" />
                {t('Còn hàng · Sẵn sàng giao ngay', 'In stock · Ready to ship')}
              </span>
            </div>

            <p className="mt-4 text-sm leading-[1.6] text-[#52525B] md:text-base">
              {activeGarment.description}
            </p>

            {/* Color Variant Selector on Detail Page */}
            {garment.colorVariants && garment.colorVariants.length > 1 && (
              <div className="mt-6 border-t border-[#111111]/12 pt-5">
                <p className="mb-2.5 text-xs font-semibold text-[#111111]">
                  {t('Màu sắc:', 'Color:')} <span className="font-normal text-[#6B6B6A]">{activeGarment.colorway}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {garment.colorVariants.map((variant, idx) => {
                    const active = idx === variantIdx;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        onClick={() => {
                          setVariantIdx(idx);
                          setAngleIdx(0);
                        }}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                          active
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: variant.hex }}
                        />
                        <span>{localizeCatalogText(variant.name, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size & Inline Interactive Size Advisor */}
            <div className="mt-7 border-t border-[#111111]/12 pt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold uppercase tracking-[0.1em] text-[#111111]">
                    {t('Chọn size', 'Select Size')} ({selectedSize})
                  </span>
                  {myFitSize && (
                    <button
                      type="button"
                      data-testid="pdp-my-fit"
                      onClick={() => setSelectedSize(myFitSize)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors active:scale-95 ${
                        selectedSize === myFitSize
                          ? 'border-[#16A34A]/30 bg-[#16A34A]/10 text-[#15803D] dark:text-[#4ADE80]'
                          : 'border-[#9E1B24]/30 bg-[#9E1B24]/8 text-[#9E1B24] hover:bg-[#9E1B24] hover:text-white'
                      }`}
                    >
                      {selectedSize === myFitSize ? <Check size={11} strokeWidth={2.2} /> : <Ruler size={11} strokeWidth={2} />}
                      <span>
                        {selectedSize === myFitSize
                          ? t(`Chuẩn dáng bạn (${myFitSize})`, `Your Fit (${myFitSize})`)
                          : t(`Chuẩn dáng bạn: ${myFitSize} · Chọn`, `Your Fit: ${myFitSize} · Pick`)}
                      </span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowQuickFit((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-95 ${
                      showQuickFit
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#111111]/15 bg-[#F4F4F5] text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    <Ruler size={12} strokeWidth={1.6} />
                    <span>{t('Tính size nhanh', 'Quick Fit')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide((v) => !v)}
                    className="inline-flex items-center gap-1 font-medium text-[#6B6B6A] underline underline-offset-4 hover:text-[#9E1B24]"
                  >
                    <span>{showSizeGuide ? t('Ẩn bảng đo', 'Hide Chart') : t('Bảng size', 'Size Chart')}</span>
                  </button>
                </div>
              </div>

              {showQuickFit && (
                <div className="mb-4 rounded-2xl border border-[#111111]/12 bg-[#F4F4F5]/75 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#111111]">
                      Ước lượng size theo chiều cao &amp; cân nặng
                    </span>
                    <button
                      type="button"
                      onClick={applyQuickFit}
                      className="rounded-full bg-[#111111] px-3 py-1 text-[11px] font-semibold text-white transition-all hover:bg-[#9E1B24] active:scale-95"
                    >
                      Chọn Size {liveFitRec.size}
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#FFFFFF] p-2.5">
                      <label htmlFor="pdp-fit-height" className="flex justify-between text-[11px] text-[#52525B]">
                        <span>Chiều cao</span>
                        <strong className="tabular-nums text-[#111111]">{fitHeight} cm</strong>
                      </label>
                      <input
                        id="pdp-fit-height"
                        type="range"
                        min={152}
                        max={190}
                        value={fitHeight}
                        onChange={(e) => setFitHeight(Number(e.target.value))}
                        className="mt-1.5 w-full accent-[#111111]"
                      />
                    </div>
                    <div className="rounded-xl bg-[#FFFFFF] p-2.5">
                      <label htmlFor="pdp-fit-weight" className="flex justify-between text-[11px] text-[#52525B]">
                        <span>Cân nặng</span>
                        <strong className="tabular-nums text-[#111111]">{fitWeight} kg</strong>
                      </label>
                      <input
                        id="pdp-fit-weight"
                        type="range"
                        min={44}
                        max={95}
                        value={fitWeight}
                        onChange={(e) => setFitWeight(Number(e.target.value))}
                        className="mt-1.5 w-full accent-[#111111]"
                      />
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#52525B]">
                    Đề xuất: <strong className="text-[#9E1B24]">Size {liveFitRec.size}</strong> —{' '}
                    {liveFitRec.reason}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                {garment.sizes.map((size) => {
                  const active = selectedSize === size;
                  const isMyFit = myFitSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      onMouseEnter={() => setCursor('pointer')}
                      onMouseLeave={resetCursor}
                      className={`relative min-w-[56px] rounded-xl border px-4 py-2.5 text-xs font-semibold tracking-[0.06em] transition-all active:scale-95 ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                          : isMyFit
                            ? 'border-[#9E1B24]/45 bg-[#9E1B24]/[0.04] text-[#111111] hover:border-[#111111]'
                            : 'border-[#111111]/18 bg-transparent text-[#111111] hover:border-[#111111]'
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
              <p className="mt-2.5 text-xs text-[#6B6B6A]">{activeGarment.fitNote}</p>

              {showSizeGuide && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#111111]/12 bg-[#F4F4F5]/75 p-4 text-xs">
                  <p className="mb-2.5 font-semibold uppercase tracking-[0.1em] text-[#111111]">
                    Tham khảo số đo chuẩn Việt Nam
                  </p>
                  <div className="overflow-hidden rounded-xl border border-[#111111]/8 bg-[#FFFFFF] px-3">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-[#111111]/12 text-[10.5px] uppercase text-[#6B6B6A]">
                          <th className="py-2">Size</th>
                          <th className="py-2">Chiều cao</th>
                          <th className="py-2">Cân nặng</th>
                          <th className="py-2">Ngực</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#111111]/8">
                        {SIZE_CHART.map((row) => (
                          <tr key={row.size}>
                            <td className="py-2 font-semibold">{row.size}</td>
                            <td className="py-2">{row.height}</td>
                            <td className="py-2">{row.weight}</td>
                            <td className="py-2">{row.bust}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Quantity + Actions */}
            <div ref={buyActionsRef} className="mt-6 flex items-center gap-3">
              <div className="inline-flex h-12 items-center overflow-hidden rounded-full border border-[#111111]/20 bg-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="flex h-full w-10 items-center justify-center transition-all hover:bg-[#F4F4F5] active:scale-95"
                >
                  <Minus size={14} strokeWidth={1.5} />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Tăng số lượng"
                  className="flex h-full w-10 items-center justify-center transition-all hover:bg-[#F4F4F5] active:scale-95"
                >
                  <Plus size={14} strokeWidth={1.5} />
                </button>
              </div>

              <MagneticButton
                variant="dark"
                onClick={() => handleAddMultiple(false)}
                className="h-12 flex-1"
              >
                <ShoppingBag size={15} strokeWidth={1.5} />
                <span>{t('Thêm vào giỏ', 'Add to Bag')}</span>
              </MagneticButton>

              <button
                type="button"
                onClick={(e) => toggleWishlist(garment.id, e.currentTarget, selectedSize)}
                aria-label={wished ? 'Bỏ khỏi yêu thích' : 'Lưu vào yêu thích'}
                title={wished ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-all active:scale-95 ${
                  wished
                    ? 'border-[#9E1B24] bg-[#9E1B24] text-[#FFFFFF]'
                    : 'border-[#111111]/20 bg-transparent text-[#111111] hover:border-[#111111]'
                }`}
              >
                <Heart size={16} strokeWidth={1.5} className={wished ? 'fill-current' : ''} />
              </button>
            </div>

            <Link
              to={rackHref}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6B6A] hover:text-[#111111]"
            >
              <ArrowLeft size={13} />
              <span>{t(`Quay lại giá treo ${localizeCatalogText(garment.category, lang)}`, `Back to ${localizeCatalogText(garment.category, lang)} Racks`)}</span>
            </Link>

            <button
              type="button"
              onClick={() => handleAddMultiple(true)}
              onMouseEnter={() => setCursor('pointer')}
              onMouseLeave={resetCursor}
              className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#9E1B24] bg-[#9E1B24] text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] transition-all hover:opacity-90 active:scale-95"
            >
              <Zap size={14} strokeWidth={1.5} />
              <span>{t('Mua ngay', 'Buy Now')} — {formatVND(activeGarment.price * quantity)}</span>
            </button>

            {/* Technical Material Ledger */}
            <dl className="mt-7 overflow-hidden rounded-2xl border border-[#111111]/10 bg-[#F4F4F5]/80 px-4 text-xs dark:border-white/10 dark:bg-[#16161C]">
              <div className="flex justify-between gap-4 border-b border-[#111111]/10 py-3 dark:border-white/10">
                <dt className="font-medium text-[#6B6B6A] dark:text-[#A1A1AA]">{t('Chất liệu', 'Composition')}</dt>
                <dd className="text-right font-medium text-[#111111] dark:text-[#F4F4F5]">{activeGarment.composition}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#111111]/10 py-3 dark:border-white/10">
                <dt className="font-medium text-[#6B6B6A] dark:text-[#A1A1AA]">{t('Định lượng vải', 'Fabric Weight')}</dt>
                <dd className="text-right font-medium text-[#111111] dark:text-[#F4F4F5]">{activeGarment.weight}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#111111]/10 py-3 dark:border-white/10">
                <dt className="font-medium text-[#6B6B6A] dark:text-[#A1A1AA]">{t('Màu sắc', 'Colorway')}</dt>
                <dd className="text-right font-medium text-[#111111] dark:text-[#F4F4F5]">{activeGarment.colorway}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="font-medium text-[#6B6B6A] dark:text-[#A1A1AA]">{t('Xuất xứ', 'Origin')}</dt>
                <dd className="text-right font-medium text-[#111111] dark:text-[#F4F4F5]">{activeGarment.origin}</dd>
              </div>
            </dl>

            {/* Commitments */}
            <div className="mt-4 space-y-2.5 rounded-2xl border border-[#111111]/8 bg-[#F4F4F5]/80 p-4 text-xs text-[#111111]">
              <div className="flex items-center gap-2.5">
                <Truck size={15} strokeWidth={1.5} className="text-[#9E1B24]" />
                <span>{t('Giao hỏa tốc 2H tại TP.HCM & Hà Nội (Freeship đơn từ 3.000.000₫)', '2H Express Delivery in HCMC & Hanoi (Free over 3,000,000₫)')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RefreshCw size={15} strokeWidth={1.5} className="text-[#9E1B24]" />
                <span>{t('Đổi size hoặc đổi mẫu miễn phí trong vòng 14 ngày', 'Free 14-day size or style exchange')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={15} strokeWidth={1.5} className="text-[#9E1B24]" />
                <span>{t('Tặng túi vải bảo quản & bảo hành đường may trọn đời', 'Includes dust bag & lifetime stitching warranty')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recently Viewed Horizontal Strip */}
        {recentlyViewed.length > 0 && (
          <section
            data-testid="recently-viewed-strip"
            className="mt-16 border-t border-[#111111]/12 pt-10"
          >
            <div className="mb-5 flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
                  {t('LỊCH SỬ XEM NHANH', 'RECENT HISTORY')}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#111111] sm:text-2xl">
                  {t('Vừa xem gần đây', 'Recently Viewed')}
                </h2>
              </div>
              <span className="text-xs text-[#6B6B6A] tabular-nums">
                {recentlyViewed.length} {t('mẫu', 'items')}
              </span>
            </div>

            <div className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2">
              {recentlyViewed.map((item) => {
                const localized = localizeGarment(item, lang);
                const thumbSrc = localized.angles[0]?.src ?? '';
                const isCutoutThumb = thumbSrc.startsWith('/cutouts/');
                return (
                  <Link
                    key={item.id}
                    to={`/san-pham/${item.id}`}
                    className="group w-[148px] shrink-0 snap-start rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] p-2.5 transition-all hover:border-[#111111]/30 dark:border-white/10 dark:bg-[#16161C] sm:w-[172px]"
                  >
                    <div className="studio-stage aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#111111]/6">
                      <img
                        src={thumbSrc}
                        alt={localized.name}
                        loading="lazy"
                        className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${
                          isCutoutThumb ? 'object-contain p-3' : 'object-cover object-top'
                        }`}
                      />
                    </div>
                    <p className="mt-2 truncate text-xs font-semibold text-[#111111] dark:text-[#F4F4F5]">
                      {localized.name}
                    </p>
                    <p className="mt-0.5 text-[11px] font-bold tabular-nums text-[#9E1B24]">
                      {formatVND(localized.price)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Related Products */}
        <section className="mt-20 border-t border-[#111111]/12 pt-14">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
                {t('PHỐI ĐỒ CÙNG PHONG CÁCH', 'STYLE WITH THIS PIECE')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                {t('Có thể bạn cũng thích', 'You May Also Like')}
              </h2>
            </div>
            <Link
              to="/gia-treo"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B6B6A] hover:text-[#111111]"
            >
              {t('Xem tất cả →', 'View All →')}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {related.map((item) => (
              <ProductCard key={item.id} garment={item} onQuickView={onQuickView} />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Mobile Add-to-Bag Bar (appears once scrolled past main CTA) */}
      <AnimatePresence>
        {showStickyMobileBar && (
          <motion.div
            data-testid="mobile-sticky-buy-bar"
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-[80] border-t border-[#111111]/12 bg-white/95 px-3.5 py-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgba(17,17,17,0.1)] backdrop-blur-md dark:border-white/15 dark:bg-[#111116]/95 md:hidden"
          >
            <div className="mx-auto flex max-w-lg items-center gap-3">
              <div className="h-11 w-9 shrink-0 overflow-hidden rounded-lg border border-[#111111]/10 bg-[#F5F5F4] dark:border-white/12 dark:bg-[#1D1D24]">
                <img
                  src={currentAngle.src}
                  alt={activeGarment.name}
                  className={`h-full w-full ${
                    isHeroCutout || isHeroTransparentModel
                      ? 'object-contain p-1'
                      : 'object-cover object-top'
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#111111] dark:text-[#F4F4F5]">
                  {activeGarment.name}
                </p>
                <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                  <span className="font-bold tabular-nums text-[#9E1B24]">
                    {formatVND(activeGarment.price)}
                  </span>
                  <span className="rounded-full border border-[#111111]/15 px-1.5 py-0.2 text-[10px] font-semibold text-[#52525B] dark:border-white/20 dark:text-[#D4D4D8]">
                    Size {selectedSize}
                  </span>
                </div>
              </div>
              <button
                type="button"
                data-testid="mobile-sticky-add-btn"
                onClick={() => handleAddMultiple(false)}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[11px] font-semibold text-white transition-transform hover:bg-[#9E1B24] active:scale-95 dark:bg-[#F4F4F5] dark:text-[#111111]"
              >
                <ShoppingBag size={13} strokeWidth={1.8} />
                <span>{t('Thêm vào giỏ', 'Add to Bag')}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
