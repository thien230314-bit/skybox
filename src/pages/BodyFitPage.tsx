import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Ruler,
  ShoppingBag,
} from 'lucide-react';
import { Garment } from '../types/atelier';
import { formatVND } from '../data/atelierData';
import { WishlistHeartButton } from '../components/ui/WishlistHeartButton';
import { getBaseGarmentId } from '../utils/variantHelper';
import { localizeCatalogText } from '../utils/catalogI18n';
import {
  BODY_PRESETS,
  BODY_SHAPE_OPTIONS,
  BodyMatchedProduct,
  BodyProfile,
  BodyShapeId,
  BodyZone,
  DEFAULT_BODY_PROFILE,
  EU_TO_FOOT_CM,
  FOOT_WIDTH_CM_MAP,
  FootWidthType,
  estimateMeasurementsFromHeightWeight,
  inferFootWidthFromCm,
  loadSavedBodyProfile,
  matchProductsToBody,
  recommendBottomSize,
  recommendShoeSize,
  recommendTopSize,
  saveBodyProfile,
} from '../data/bodyFitData';
import { BodyBlueprintSvg } from '../components/bodyfit/BodyBlueprintSvg';
import { EditorialSlider } from '../components/ui/kit/EditorialSlider';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface BodyFitPageProps {
  onQuickView: (garment: Garment) => void;
}

const SIZE_CHART_ROWS = [
  { top: 'XS', height: '155–163 cm', weight: '45–52 kg', waist: '62–66 cm', pant: '27–28' },
  { top: 'S', height: '162–169 cm', weight: '52–59 kg', waist: '67–74 cm', pant: '28–29' },
  { top: 'M', height: '168–175 cm', weight: '60–69 kg', waist: '75–79 cm', pant: '30' },
  { top: 'L', height: '174–182 cm', weight: '70–80 kg', waist: '80–90 cm', pant: '31–32' },
  { top: 'XL', height: '180–190 cm', weight: '81–98 kg', waist: '91–102 cm', pant: '34' },
];

function MatchedProductCard({
  item,
  onQuickView,
}: {
  item: BodyMatchedProduct;
  onQuickView: (garment: Garment) => void;
}) {
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();
  const imgRef = useRef<HTMLImageElement>(null);
  const [chosenSize, setChosenSize] = useState(item.recommendedSize);
  const [added, setAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const onModelUrl = item.garment.angles.find(
    (a) => a.src.includes('/models/') || a.src.includes('/model-') || a.src.startsWith('http')
  )?.src;
  const displaySrc = hovered && onModelUrl ? onModelUrl : item.image;
  const isTransparentModel =
    displaySrc.includes('/model-') ||
    (displaySrc.includes('/models/') && displaySrc.endsWith('.png'));
  const isFullPhotoModel = displaySrc.includes('/models/m_') || displaySrc.startsWith('http');

  useEffect(() => {
    setChosenSize(item.recommendedSize);
  }, [item.recommendedSize]);

  const handleAdd = () => {
    addToCart(item.garment, chosenSize, false, imgRef.current);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col"
    >
      <div className="relative flex aspect-[3/3.6] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F5F5F4] ring-1 ring-black/[0.04] transition-shadow duration-300 group-hover:shadow-[0_12px_28px_rgba(17,17,17,0.08)]">
        <img
          ref={imgRef}
          src={displaySrc}
          alt={item.title}
          loading="lazy"
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
            isTransparentModel
              ? 'object-contain object-top p-2'
              : isFullPhotoModel
              ? 'object-cover object-top'
              : item.isCutout
              ? 'object-contain p-5 drop-shadow-[0_14px_18px_rgba(17,17,17,0.14)]'
              : 'object-cover object-top'
          }`}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between pt-3">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <Link
              to={item.detailRoute}
              className="truncate text-[13px] font-semibold text-[#111111] transition-colors hover:text-[#9E1B24]"
            >
              {localizeCatalogText(item.title, lang)}
            </Link>
            <div className="flex shrink-0 items-center gap-1.5">
              <WishlistHeartButton
                itemId={getBaseGarmentId(item.garment.id)}
                itemName={item.title}
                preferredSize={item.recommendedSize}
                originRef={imgRef}
                size="sm"
                className="h-7 w-7 border-transparent bg-transparent"
              />
              <button
                type="button"
                onClick={() => onQuickView(item.garment)}
                aria-label={`Xem nhanh ${item.title}`}
                className="shrink-0 text-[#6B6B6A] transition-colors hover:text-[#111111]"
              >
                <Eye size={13} strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <div className="mt-0.5 flex items-center justify-between text-xs text-[#6B6B6A]">
            <span className="tabular-nums">{formatVND(item.price)}</span>
            <span className="text-[10.5px] font-medium text-[#9E1B24]">
              {t(`Khớp ${item.matchScore}%`, `${item.matchScore}% Match`)}
            </span>
          </div>

          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#6B6B6A]">
            {item.reason}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#111111]/10 pt-2.5">
          <div className="flex flex-wrap gap-1">
            {item.availableSizes.slice(0, 5).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setChosenSize(sz)}
                className={`rounded-lg px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  chosenSize === sz
                    ? 'bg-[#111111] text-[#FFFFFF]'
                    : 'text-[#6B6B6A] hover:text-[#111111]'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#111111] underline underline-offset-4 transition-colors hover:text-[#9E1B24]"
          >
            {added ? t(`✓ Đã thêm ${chosenSize}`, `✓ Added ${chosenSize}`) : t(`+ Thêm ${chosenSize}`, `+ Add ${chosenSize}`)}
          </button>
        </div>
      </div>
    </article>
  );
}

export function BodyFitPage({ onQuickView }: BodyFitPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();

  const initialZoneParam = searchParams.get('vung') as BodyZone | null;
  const [activeZone, setActiveZone] = useState<BodyZone>(
    initialZoneParam && ['all', 'top', 'bottom', 'foot'].includes(initialZoneParam)
      ? initialZoneParam
      : 'all'
  );

  const [profile, setProfile] = useState<BodyProfile>(
    () => loadSavedBodyProfile() ?? DEFAULT_BODY_PROFILE
  );
  const [bodyShape, setBodyShape] = useState<BodyShapeId>('balanced');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [footWidthCm, setFootWidthCm] = useState<number>(
    () => FOOT_WIDTH_CM_MAP[(loadSavedBodyProfile() ?? DEFAULT_BODY_PROFILE).footWidth]
  );
  const [showAdvancedMeasure, setShowAdvancedMeasure] = useState(false);
  const [outfitAdded, setOutfitAdded] = useState(false);
  const [outfitSwapIdx, setOutfitSwapIdx] = useState({ top: 0, bottom: 0, shoe: 0 });

  const outfitTopImgRef = useRef<HTMLImageElement>(null);
  const outfitBottomImgRef = useRef<HTMLImageElement>(null);
  const outfitShoeImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    saveBodyProfile(profile);
  }, [profile]);

  const handleSelectZone = (zone: BodyZone) => {
    setActiveZone(zone);
    const next = new URLSearchParams(searchParams);
    if (zone === 'all') next.delete('vung');
    else next.set('vung', zone);
    setSearchParams(next, { replace: true });
  };

  const updateManualField = <K extends keyof BodyProfile>(key: K, val: BodyProfile[K]) => {
    setActivePresetId(null);
    setProfile((prev) => ({ ...prev, [key]: val }));
  };

  // Automatically re-estimate chest, belly, waist, and hip whenever height, weight, or body shape changes
  const handleHeightOrWeightChange = (field: 'heightCm' | 'weightKg', val: number) => {
    setActivePresetId(null);
    setProfile((prev) => {
      const nextHeight = field === 'heightCm' ? val : prev.heightCm;
      const nextWeight = field === 'weightKg' ? val : prev.weightKg;
      const est = estimateMeasurementsFromHeightWeight(nextHeight, nextWeight, bodyShape);
      return {
        ...prev,
        [field]: val,
        ...est,
      };
    });
  };

  const handleSelectBodyShape = (shapeId: BodyShapeId) => {
    setActivePresetId(null);
    setBodyShape(shapeId);
    const shapeOpt = BODY_SHAPE_OPTIONS.find((s) => s.id === shapeId);
    setProfile((prev) => {
      const est = estimateMeasurementsFromHeightWeight(prev.heightCm, prev.weightKg, shapeId);
      return {
        ...prev,
        ...est,
        topFitPref: shapeOpt?.recommendedTopFit ?? prev.topFitPref,
        bottomFitPref: shapeOpt?.recommendedBottomFit ?? prev.bottomFitPref,
      };
    });
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = BODY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setProfile(preset.profile);
    setFootWidthCm(FOOT_WIDTH_CM_MAP[preset.profile.footWidth]);
    setActivePresetId(preset.id);
    if (presetId === 'slim-petite') setBodyShape('slim');
    else if (presetId === 'relaxed-belly') setBodyShape('belly');
    else if (presetId === 'tall-athletic') setBodyShape('athletic');
    else setBodyShape('balanced');
  };

  const handleSelectFootWidth = (nextWidth: FootWidthType) => {
    setFootWidthCm(FOOT_WIDTH_CM_MAP[nextWidth]);
    updateManualField('footWidth', nextWidth);
  };

  const handleFootWidthCmSlide = (nextCm: number) => {
    setFootWidthCm(nextCm);
    updateManualField('footWidth', inferFootWidthFromCm(nextCm));
  };

  const topRec = useMemo(() => recommendTopSize(profile), [profile]);
  const bottomRec = useMemo(() => recommendBottomSize(profile), [profile]);
  const shoeRec = useMemo(() => recommendShoeSize(profile), [profile]);
  const matched = useMemo(() => matchProductsToBody(profile), [profile]);

  const activeOutfitSet = useMemo(() => {
    const top =
      matched.tops.length > 0
        ? matched.tops[outfitSwapIdx.top % matched.tops.length]
        : matched.outfitSet.top;
    const bottom =
      matched.bottoms.length > 0
        ? matched.bottoms[outfitSwapIdx.bottom % matched.bottoms.length]
        : matched.outfitSet.bottom;
    const shoe =
      matched.shoes.length > 0
        ? matched.shoes[outfitSwapIdx.shoe % matched.shoes.length]
        : matched.outfitSet.shoe;
    return {
      top,
      bottom,
      shoe,
      totalPrice: top.garment.price + bottom.garment.price + shoe.garment.price,
    };
  }, [matched, outfitSwapIdx]);

  const visibleProducts = useMemo(() => {
    if (activeZone === 'top') return matched.tops;
    if (activeZone === 'bottom') return matched.bottoms;
    if (activeZone === 'foot') return matched.shoes;
    return [
      ...matched.tops.slice(0, 4),
      ...matched.bottoms.slice(0, 4),
      ...matched.shoes.slice(0, 4),
    ];
  }, [activeZone, matched]);

  const handleAddOutfitSet = () => {
    const { top, bottom, shoe } = activeOutfitSet;
    addToCart(top.garment, top.recommendedSize, false, outfitTopImgRef.current);
    addToCart(bottom.garment, bottom.recommendedSize, false, outfitBottomImgRef.current);
    addToCart(shoe.garment, shoe.recommendedSize, false, outfitShoeImgRef.current);
    setOutfitAdded(true);
    window.setTimeout(() => setOutfitAdded(false), 1800);
  };

  const footWidthText =
    profile.footWidth === 'wide'
      ? t('Chân bè / Mu cao', 'Wide / High Instep')
      : profile.footWidth === 'slim'
      ? t('Chân thon gọn', 'Slim Foot')
      : t('Bình thường', 'Standard');

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-24 pt-[68px] text-[#111111] md:pt-[86px]">
      <div className="mx-auto max-w-[1440px] px-4 pt-8 md:px-8 md:pt-10">
        {/* Header + 1-Click Quick Body Presets */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/12 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B7280]">
              {t('Hỗ trợ chọn cỡ nhanh · Không cần thước dây', 'Quick Fit Advisor · No tape measure needed')}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              {t('Đo Size Theo Chiều Cao & Cân Nặng', 'Size Recommendation by Height & Weight')}
            </h1>
            <p className="mt-1.5 text-xs text-[#6B7280] sm:text-sm">
              {t(
                'Chỉ cần chọn chiều cao, cân nặng và dáng người bên dưới — hệ thống tự quy đổi ngay cỡ Áo, Quần và Giày vừa vặn nhất.',
                'Select your height, weight, and build below — Skybox instantly recommends your best Top, Bottom, and Sneaker sizes.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#6B6B6A]">{t('Mẫu nhanh:', 'Presets:')}</span>
            {BODY_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.summary}
                  onClick={() => handleApplyPreset(preset.id)}
                  className={`rounded-full border px-3 py-1 font-medium transition-colors ${
                    active
                      ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                      : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                  }`}
                >
                  {(lang === 'en' ? preset.labelEn : preset.label).split(' · ')[0]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setProfile(DEFAULT_BODY_PROFILE);
                setBodyShape('balanced');
                setActivePresetId('balanced-studio');
              }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[#6B6B6A] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white"
            >
              <RotateCcw size={12} />
              <span>{t('Đặt lại', 'Reset')}</span>
            </button>
          </div>
        </div>

        {/* Big Unmistakable 3-Card Live Size Result Dashboard */}
        <div
          aria-label={t('Kết quả đo size hiện tại', 'Current size recommendations')}
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <button
            type="button"
            onClick={() => handleSelectZone(activeZone === 'top' ? 'all' : 'top')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
              activeZone === 'top'
                ? 'border-[#111111] bg-[#111111] text-white shadow-sm dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                : 'border-[#111111]/12 bg-[#FAFAFA] text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
            }`}
          >
            <div>
              <span
                className={`text-[10.5px] font-bold uppercase tracking-[0.1em] ${
                  activeZone === 'top' ? 'text-white/75 dark:!text-[#111111]/75' : 'text-[#6B7280] dark:text-[#A1A1AA]'
                }`}
              >
                {t('01 · Size Áo Đề Xuất', '01 · Recommended Top Size')}
              </span>
              <p
                className={`mt-1 text-xs ${
                  activeZone === 'top' ? 'text-white/85 dark:!text-[#111111]/85' : 'text-[#52525B] dark:text-[#D4D4D8]'
                }`}
              >
                {t(`Ngực ~${profile.chestCm}cm · Bụng ~${profile.bellyCm}cm`, `Chest ~${profile.chestCm}cm · Belly ~${profile.bellyCm}cm`)}
              </p>
              <p
                className={`mt-0.5 text-[11px] font-medium ${
                  activeZone === 'top' ? 'text-white/90 dark:!text-[#9E1B24]' : 'text-[#9E1B24]'
                }`}
              >
                {lang === 'en' ? topRec.fitStyleLabelEn : topRec.fitStyleLabel}
              </p>
            </div>
            <div className="shrink-0 pl-3 text-right">
              <motion.span
                key={topRec.size}
                initial={{ scale: 1.08, opacity: 0.75 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                data-testid="rec-top-size"
                className="inline-block font-display text-3xl font-bold tracking-tight"
              >
                {topRec.size}
              </motion.span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectZone(activeZone === 'bottom' ? 'all' : 'bottom')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
              activeZone === 'bottom'
                ? 'border-[#111111] bg-[#111111] text-white shadow-sm dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                : 'border-[#111111]/12 bg-[#FAFAFA] text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
            }`}
          >
            <div>
              <span
                className={`text-[10.5px] font-bold uppercase tracking-[0.1em] ${
                  activeZone === 'bottom' ? 'text-white/75 dark:!text-[#111111]/75' : 'text-[#6B7280] dark:text-[#A1A1AA]'
                }`}
              >
                {t('02 · Size Quần Đề Xuất', '02 · Recommended Bottom Size')}
              </span>
              <p
                className={`mt-1 text-xs ${
                  activeZone === 'bottom' ? 'text-white/85 dark:!text-[#111111]/85' : 'text-[#52525B] dark:text-[#D4D4D8]'
                }`}
              >
                {t(`Eo ~${profile.waistCm}cm · Hông ~${profile.hipCm}cm`, `Waist ~${profile.waistCm}cm · Hip ~${profile.hipCm}cm`)}
              </p>
              <p
                className={`mt-0.5 text-[11px] font-medium ${
                  activeZone === 'bottom' ? 'text-white/90 dark:!text-[#9E1B24]' : 'text-[#9E1B24]'
                }`}
              >
                {t(`Tương đương chữ ${bottomRec.alphaSize}`, `Alpha equivalent ${bottomRec.alphaSize}`)}
              </p>
            </div>
            <div className="shrink-0 pl-3 text-right">
              <motion.span
                key={bottomRec.numericSize}
                initial={{ scale: 1.08, opacity: 0.75 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                data-testid="rec-bottom-size"
                className="inline-block font-display text-3xl font-bold tracking-tight tabular-nums"
              >
                {bottomRec.numericSize}
              </motion.span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectZone(activeZone === 'foot' ? 'all' : 'foot')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
              activeZone === 'foot'
                ? 'border-[#111111] bg-[#111111] text-white shadow-sm dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                : 'border-[#111111]/12 bg-[#FAFAFA] text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
            }`}
          >
            <div>
              <span
                className={`text-[10.5px] font-bold uppercase tracking-[0.1em] ${
                  activeZone === 'foot' ? 'text-white/75 dark:!text-[#111111]/75' : 'text-[#6B7280] dark:text-[#A1A1AA]'
                }`}
              >
                {t('03 · Size Giày Sneaker', '03 · Sneaker Size')}
              </span>
              <p
                className={`mt-1 text-xs ${
                  activeZone === 'foot' ? 'text-white/85 dark:!text-[#111111]/85' : 'text-[#52525B] dark:text-[#D4D4D8]'
                }`}
              >
                {t(`Dài chân ${profile.footLengthCm.toFixed(1)}cm`, `Foot ${profile.footLengthCm.toFixed(1)}cm`)} · {footWidthText}
              </p>
              <p
                className={`mt-0.5 text-[11px] font-medium ${
                  activeZone === 'foot' ? 'text-white/90 dark:!text-[#9E1B24]' : 'text-[#9E1B24]'
                }`}
              >
                {shoeRec.wideAdjusted ? t('Đã cộng +1 cho chân bè', '+1 size applied for wide foot') : t('Đi đúng cỡ tiêu chuẩn', 'True to standard size')}
              </p>
            </div>
            <div className="shrink-0 pl-3 text-right">
              <motion.span
                key={shoeRec.size}
                initial={{ scale: 1.08, opacity: 0.75 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                data-testid="rec-shoe-size"
                className="inline-block font-display text-3xl font-bold tracking-tight tabular-nums"
              >
                {shoeRec.size}
              </motion.span>
            </div>
          </button>
        </div>

        {/* Main 2-Column Workbench */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Right Controls First on Mobile via order, or Left Blueprint + Outfit Bar on Desktop */}
          <div className="order-2 space-y-6 lg:order-1 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#111111]/10 dark:border-white/10">
              <BodyBlueprintSvg
                profile={profile}
                activeZone={activeZone}
                onSelectZone={handleSelectZone}
                recommendedTopSize={topRec.size}
                recommendedBottomSize={bottomRec.numericSize}
                recommendedShoeSize={shoeRec.size}
              />

              {/* Inline Quick-Adjust Panel inside the Silhouette Card (avoids scrolling back up) */}
              <div
                data-testid="blueprint-quick-adjust"
                className="border-t border-[#111111]/10 bg-white p-3.5 sm:p-4 dark:border-white/10 dark:bg-[#141418]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52525B] dark:text-[#A1A1AA]">
                    {t('Chỉnh nhanh ngay tại đây', 'Quick Adjust Here')}
                  </span>

                  <div className="flex flex-wrap gap-1" role="tablist" aria-label={t('Chọn vùng chỉnh nhanh', 'Quick-adjust zone')}>
                    {[
                      { id: 'all' as const, label: t('Tất cả', 'All') },
                      { id: 'top' as const, label: t('Thân trên', 'Top') },
                      { id: 'bottom' as const, label: t('Eo & Hông', 'Bottom') },
                      { id: 'foot' as const, label: t('Bàn chân', 'Foot') },
                    ].map((zoneTab) => {
                      const active = activeZone === zoneTab.id;
                      return (
                        <button
                          key={zoneTab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          data-testid={`quick-zone-${zoneTab.id}`}
                          onClick={() => handleSelectZone(zoneTab.id)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                              : 'border-[#111111]/12 bg-[#FAFAFA] text-[#52525B] hover:border-[#111111]/40 hover:text-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#D4D4D8] dark:hover:text-white'
                          }`}
                        >
                          {zoneTab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeZone}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="mt-3 space-y-2.5"
                  >
                    {(() => {
                      type StepperConfig = {
                        id: string;
                        label: string;
                        valueDisplay: string;
                        value: number;
                        min: number;
                        max: number;
                        step: number;
                        onChange: (next: number) => void;
                      };

                      const steppersByZone: Record<BodyZone, StepperConfig[]> = {
                        all: [
                          {
                            id: 'height',
                            label: t('Chiều cao', 'Height'),
                            valueDisplay: `${profile.heightCm}cm`,
                            value: profile.heightCm,
                            min: 148,
                            max: 195,
                            step: 1,
                            onChange: (v) => handleHeightOrWeightChange('heightCm', v),
                          },
                          {
                            id: 'weight',
                            label: t('Cân nặng', 'Weight'),
                            valueDisplay: `${profile.weightKg}kg`,
                            value: profile.weightKg,
                            min: 40,
                            max: 115,
                            step: 1,
                            onChange: (v) => handleHeightOrWeightChange('weightKg', v),
                          },
                          {
                            id: 'foot',
                            label: t('Dài chân', 'Foot'),
                            valueDisplay: `${profile.footLengthCm.toFixed(1)}cm`,
                            value: profile.footLengthCm,
                            min: 22.0,
                            max: 30.5,
                            step: 0.2,
                            onChange: (v) => updateManualField('footLengthCm', Number(v.toFixed(1))),
                          },
                        ],
                        top: [
                          {
                            id: 'chest',
                            label: t('Ngực', 'Chest'),
                            valueDisplay: `${profile.chestCm}cm`,
                            value: profile.chestCm,
                            min: 76,
                            max: 124,
                            step: 1,
                            onChange: (v) => updateManualField('chestCm', v),
                          },
                          {
                            id: 'belly',
                            label: t('Bụng', 'Belly'),
                            valueDisplay: `${profile.bellyCm}cm`,
                            value: profile.bellyCm,
                            min: 62,
                            max: 120,
                            step: 1,
                            onChange: (v) => updateManualField('bellyCm', v),
                          },
                        ],
                        bottom: [
                          {
                            id: 'waist',
                            label: t('Eo', 'Waist'),
                            valueDisplay: `${profile.waistCm}cm`,
                            value: profile.waistCm,
                            min: 58,
                            max: 112,
                            step: 1,
                            onChange: (v) => updateManualField('waistCm', v),
                          },
                          {
                            id: 'hip',
                            label: t('Hông', 'Hip'),
                            valueDisplay: `${profile.hipCm}cm`,
                            value: profile.hipCm,
                            min: 80,
                            max: 124,
                            step: 1,
                            onChange: (v) => updateManualField('hipCm', v),
                          },
                        ],
                        foot: [
                          {
                            id: 'foot',
                            label: t('Dài chân', 'Foot'),
                            valueDisplay: `${profile.footLengthCm.toFixed(1)}cm`,
                            value: profile.footLengthCm,
                            min: 22.0,
                            max: 30.5,
                            step: 0.2,
                            onChange: (v) => updateManualField('footLengthCm', Number(v.toFixed(1))),
                          },
                        ],
                      };

                      const steppers = steppersByZone[activeZone];
                      const gridColsClass =
                        steppers.length === 3
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : steppers.length === 2
                            ? 'grid-cols-2'
                            : 'grid-cols-1';

                      return (
                        <div className={`grid gap-2 ${gridColsClass}`}>
                          {steppers.map((item) => {
                            const canDec = item.value > item.min + 1e-6;
                            const canInc = item.value < item.max - 1e-6;
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-1.5 rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] px-2.5 py-2 dark:border-white/10 dark:bg-[#1B1B22]"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-[10px] font-medium uppercase tracking-[0.05em] text-[#6B7280] dark:text-[#A1A1AA]">
                                    {item.label}
                                  </p>
                                  <p
                                    data-testid={`quick-val-${item.id}`}
                                    className="text-xs font-bold tabular-nums text-[#111111] dark:text-[#F4F4F5]"
                                  >
                                    {item.valueDisplay}
                                  </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    data-testid={`quick-dec-${item.id}`}
                                    disabled={!canDec}
                                    onClick={() =>
                                      item.onChange(
                                        Math.max(item.min, Number((item.value - item.step).toFixed(2)))
                                      )
                                    }
                                    aria-label={t(`Giảm ${item.label}`, `Decrease ${item.label}`)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-transform hover:border-[#111111] active:scale-90 disabled:opacity-35 dark:border-white/15 dark:bg-[#27272F] dark:text-[#F4F4F5]"
                                  >
                                    <Minus size={12} strokeWidth={2.4} />
                                  </button>
                                  <button
                                    type="button"
                                    data-testid={`quick-inc-${item.id}`}
                                    disabled={!canInc}
                                    onClick={() =>
                                      item.onChange(
                                        Math.min(item.max, Number((item.value + item.step).toFixed(2)))
                                      )
                                    }
                                    aria-label={t(`Tăng ${item.label}`, `Increase ${item.label}`)}
                                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-transform hover:border-[#111111] active:scale-90 disabled:opacity-35 dark:border-white/15 dark:bg-[#27272F] dark:text-[#F4F4F5]"
                                  >
                                    <Plus size={12} strokeWidth={2.4} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {/* Zone-Specific Fit / Width Quick Toggles */}
                    {activeZone !== 'all' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#111111]/8 bg-[#FAFAFA] px-3 py-2 dark:border-white/10 dark:bg-[#1B1B22]">
                        <span className="text-[11px] font-semibold text-[#52525B] dark:text-[#A1A1AA]">
                          {activeZone === 'top'
                            ? t('Phom áo:', 'Top fit:')
                            : activeZone === 'bottom'
                              ? t('Phom quần:', 'Bottom cut:')
                              : t('Bề ngang:', 'Foot width:')}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(activeZone === 'top'
                            ? ([
                                { id: 'clean', label: t('Ôm gọn', 'Trim') },
                                { id: 'relaxed', label: t('Thoải mái', 'Relaxed') },
                                { id: 'boxy', label: t('Rộng boxy', 'Boxy') },
                              ] as const)
                            : activeZone === 'bottom'
                              ? ([
                                  { id: 'tailored', label: t('Ống đứng', 'Straight') },
                                  { id: 'wide', label: t('Ống rộng', 'Wide') },
                                  { id: 'highwaist', label: t('Cạp cao', 'High-Waist') },
                                ] as const)
                              : ([
                                  { id: 'slim', label: t('Thon', 'Narrow') },
                                  { id: 'standard', label: t('Vừa', 'Standard') },
                                  { id: 'wide', label: t('Bè (+1)', 'Wide (+1)') },
                                ] as const)
                          ).map((opt) => {
                            const selected =
                              activeZone === 'top'
                                ? profile.topFitPref === opt.id
                                : activeZone === 'bottom'
                                  ? profile.bottomFitPref === opt.id
                                  : profile.footWidth === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                data-testid={`quick-opt-${activeZone}-${opt.id}`}
                                onClick={() => {
                                  if (activeZone === 'top') {
                                    updateManualField('topFitPref', opt.id as BodyProfile['topFitPref']);
                                  } else if (activeZone === 'bottom') {
                                    updateManualField('bottomFitPref', opt.id as BodyProfile['bottomFitPref']);
                                  } else {
                                    handleSelectFootWidth(opt.id as FootWidthType);
                                  }
                                }}
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors active:scale-95 ${
                                  selected
                                    ? 'border-[#9E1B24] bg-[#9E1B24] text-white'
                                    : 'border-[#111111]/12 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#27272F] dark:text-[#F4F4F5]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* 1-Click Complete Set Matching Calculated Sizes */}
            <div className="rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-5 dark:border-white/10 dark:bg-[#141418]">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#9E1B24]">
                  {t(
                    `Bản phối chuẩn dáng (${topRec.size} · ${bottomRec.numericSize} · EU ${shoeRec.size})`,
                    `Tailored Outfit Set (${topRec.size} · ${bottomRec.numericSize} · EU ${shoeRec.size})`
                  )}
                </p>
                <motion.span
                  key={activeOutfitSet.totalPrice}
                  initial={{ scale: 1.06, opacity: 0.75 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  data-testid="outfit-total-price"
                  className="text-xs font-bold tabular-nums text-[#111111] dark:text-[#F4F4F5]"
                >
                  {formatVND(activeOutfitSet.totalPrice)}
                </motion.span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {[
                  {
                    slot: 'top' as const,
                    item: activeOutfitSet.top,
                    ref: outfitTopImgRef,
                    label: t('Áo', 'Top'),
                  },
                  {
                    slot: 'bottom' as const,
                    item: activeOutfitSet.bottom,
                    ref: outfitBottomImgRef,
                    label: t('Quần', 'Bottom'),
                  },
                  {
                    slot: 'shoe' as const,
                    item: activeOutfitSet.shoe,
                    ref: outfitShoeImgRef,
                    label: t('Giày', 'Sneaker'),
                  },
                ].map(({ slot, item, ref, label }) => (
                  <div
                    key={slot}
                    className="relative rounded-2xl border border-[#111111]/8 bg-white p-2.5 text-center dark:border-white/10 dark:bg-[#1B1B22]"
                  >
                    <button
                      type="button"
                      data-testid={`outfit-swap-${slot}`}
                      onClick={() =>
                        setOutfitSwapIdx((prev) => ({ ...prev, [slot]: prev[slot] + 1 }))
                      }
                      aria-label={t(`Đổi mẫu ${label}`, `Swap ${label}`)}
                      title={t(`Đổi mẫu ${label} khác`, `Swap ${label}`)}
                      className="absolute right-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[#111111]/12 bg-[#FAFAFA] text-[#52525B] transition-all hover:border-[#111111] hover:text-[#111111] active:rotate-90 active:scale-90 dark:border-white/15 dark:bg-[#27272F] dark:text-[#D4D4D8] dark:hover:text-white"
                    >
                      <RefreshCw size={10.5} strokeWidth={2.2} />
                    </button>
                    <div className="flex h-16 items-center justify-center pt-1">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.img
                          key={item.id}
                          ref={ref}
                          src={item.image}
                          alt={localizeCatalogText(item.title, lang)}
                          initial={{ opacity: 0.25, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0.25, scale: 0.96 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="max-h-full max-w-full object-contain"
                        />
                      </AnimatePresence>
                    </div>
                    <p className="mt-1.5 truncate text-[10.5px] font-semibold text-[#111111] dark:text-[#F4F4F5]">
                      {label} · Size {item.recommendedSize}
                    </p>
                    <p className="mt-0.5 truncate text-[9.5px] text-[#6B7280] dark:text-[#A1A1AA]">
                      {localizeCatalogText(item.title, lang)}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddOutfitSet}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-3 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9E1B24]"
              >
                {outfitAdded ? (
                  <>
                    <Check size={14} />
                    <span>{t('Đã thêm cả 3 món đúng size', 'Added all 3 tailored pieces')}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={14} />
                    <span>{t('Thêm cả set đúng số đo vào giỏ', 'Add Full Tailored Set to Cart')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right 7 cols: Effortless 3-Step All-Visible Selector */}
          <div className="order-1 space-y-5 lg:order-2 lg:col-span-7">
            {/* Step 1: Chiều cao & Cân nặng (Auto-updates measurements) */}
            <div className="rounded-3xl border border-[#111111]/10 bg-white p-5 shadow-2xs sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#111111] sm:text-base">
                  {t('Bước 1 · Chọn Chiều cao & Cân nặng', 'Step 1 · Select Height & Weight')}
                </h2>
                <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-medium text-[#52525B]">
                  {t('Tự động tính số đo 3 vòng', 'Auto-estimates measurements')}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <EditorialSlider
                  id="body-height"
                  label={t('Chiều cao', 'Height')}
                  value={profile.heightCm}
                  min={150}
                  max={190}
                  unit="cm"
                  quickValues={[160, 165, 170, 175, 180]}
                  onValueChange={(v) => handleHeightOrWeightChange('heightCm', v)}
                />
                <EditorialSlider
                  id="body-weight"
                  label={t('Cân nặng', 'Weight')}
                  value={profile.weightKg}
                  min={42}
                  max={98}
                  unit="kg"
                  quickValues={[52, 60, 68, 75, 84]}
                  onValueChange={(v) => handleHeightOrWeightChange('weightKg', v)}
                />
              </div>
            </div>

            {/* Step 2: Dáng người & Gu phom mặc */}
            <div className="rounded-3xl border border-[#111111]/10 bg-white p-5 shadow-2xs sm:p-6">
              <h2 className="mb-3 text-sm font-bold text-[#111111] sm:text-base">
                {t('Bước 2 · Chọn Dáng người & Phom mặc quen thuộc', 'Step 2 · Body Silhouette & Fit Preference')}
              </h2>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {BODY_SHAPE_OPTIONS.map((opt) => {
                  const selected = bodyShape === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectBodyShape(opt.id)}
                      className={`rounded-2xl border p-3 text-left transition-all active:scale-[0.98] ${
                        selected
                          ? 'border-[#111111] bg-[#111111] text-white shadow-2xs dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                          : 'border-[#111111]/12 bg-[#FAFAFA] text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${selected ? 'dark:!text-[#111111]' : ''}`}>
                        {lang === 'en' ? opt.labelEn : opt.label}
                      </span>
                      <span
                        className={`mt-1 block text-[11px] leading-snug ${
                          selected ? 'text-white/80 dark:!text-[#111111]/75' : 'text-[#6B7280] dark:text-[#A1A1AA]'
                        }`}
                      >
                        {lang === 'en' ? opt.hintEn : opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#111111]/8 pt-4 sm:grid-cols-2">
                <EditorialSlider
                  id="body-belly-live"
                  label={t('Vòng bụng (tự nhảy theo dáng)', 'Belly circumference')}
                  value={profile.bellyCm}
                  min={65}
                  max={110}
                  unit="cm"
                  onValueChange={(v) => updateManualField('bellyCm', v)}
                />
                <EditorialSlider
                  id="body-waist-live"
                  label={t('Vòng eo (tự nhảy theo dáng)', 'Waist circumference')}
                  value={profile.waistCm}
                  min={60}
                  max={102}
                  unit="cm"
                  onValueChange={(v) => updateManualField('waistCm', v)}
                />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#111111]/8 pt-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#52525B]">{t('Độ rộng áo muốn mặc:', 'Preferred top drape:')}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'clean' as const, label: t('Ôm gọn', 'Trim') },
                      { id: 'relaxed' as const, label: t('Thoải mái', 'Relaxed') },
                      { id: 'boxy' as const, label: t('Rộng che bụng', 'Boxy') },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateManualField('topFitPref', opt.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          profile.topFitPref === opt.id
                            ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                            : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-[#52525B]">{t('Phom quần muốn mặc:', 'Preferred bottom cut:')}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'tailored' as const, label: t('Ống đứng', 'Straight') },
                      { id: 'wide' as const, label: t('Ống rộng thoáng đùi', 'Wide Leg') },
                      { id: 'highwaist' as const, label: t('Cạp cao tôn chân', 'High-Waist') },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateManualField('bottomFitPref', opt.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          profile.bottomFitPref === opt.id
                            ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                            : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Cỡ giày thường đi & Bề ngang bàn chân */}
            <div className="rounded-3xl border border-[#111111]/10 bg-white p-5 shadow-2xs sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#111111] sm:text-base">
                  {t('Bước 3 · Cỡ Giày Thường Đi & Bề Ngang Chân', 'Step 3 · Shoe Size & Foot Width')}
                </h2>
                <span className="text-xs font-semibold text-[#9E1B24]">
                  {t(`Đề xuất EU ${shoeRec.size}`, `Recommended EU ${shoeRec.size}`)}
                </span>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[#52525B]">
                  {t('Chọn nhanh cỡ giày bạn hay mang (hoặc kéo chính xác bằng cm bên dưới):', 'Quick-pick your usual EU size (or drag exact foot length below):')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(EU_TO_FOOT_CM).map(([euStr, cm]) => {
                    const euNum = Number(euStr);
                    const isBaseMatch = shoeRec.baseSize === euNum;
                    return (
                      <button
                        key={euStr}
                        type="button"
                        onClick={() => updateManualField('footLengthCm', cm)}
                        className={`min-w-[46px] rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums transition-all active:scale-95 ${
                          isBaseMatch
                            ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                            : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                        }`}
                      >
                        {euStr}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <EditorialSlider
                  id="body-foot-length"
                  label={t('Chiều dài bàn chân', 'Foot Length')}
                  hint={t('gót đến ngón dài nhất', 'heel to longest toe')}
                  value={profile.footLengthCm}
                  min={22.5}
                  max={28.5}
                  step={0.1}
                  unit="cm"
                  onValueChange={(v) => updateManualField('footLengthCm', v)}
                />
                <EditorialSlider
                  id="body-foot-width-cm"
                  label={t('Bề ngang bàn chân', 'Foot Width')}
                  hint={t('tự nhảy theo chân thon / bè', 'syncs slim / wide')}
                  value={footWidthCm}
                  min={8.6}
                  max={11.4}
                  step={0.1}
                  unit="cm"
                  quickValues={[9.2, 9.9, 10.8]}
                  onValueChange={handleFootWidthCmSlide}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#111111]/8 pt-4">
                <span className="text-xs font-semibold text-[#52525B]">{t('Bề ngang chân:', 'Foot width:')}</span>
                {[
                  { id: 'slim' as const, label: t('Chân thon gọn', 'Slim') },
                  { id: 'standard' as const, label: t('Bình thường', 'Standard') },
                  { id: 'wide' as const, label: t('Chân bè / Mu cao (+1 size)', 'Wide / High Instep (+1 size)') },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectFootWidth(opt.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      profile.footWidth === opt.id
                        ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                        : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Advanced Tape-Measure Fine Tuning & Highlighted Size Chart */}
            <div className="rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] px-5 py-4">
              <button
                type="button"
                onClick={() => setShowAdvancedMeasure((prev) => !prev)}
                aria-expanded={showAdvancedMeasure}
                className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-[#111111] sm:text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <Ruler size={15} />
                  <span>{t('Chỉnh thêm Vòng ngực · Vòng hông & Bảng size chuẩn', 'Fine-tune Chest · Hip & Reference Size Chart')}</span>
                </span>
                {showAdvancedMeasure ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {showAdvancedMeasure && (
                <div className="mt-5 space-y-6 border-t border-[#111111]/10 pt-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <EditorialSlider
                      id="body-chest"
                      label={t('Vòng ngực / Vai', 'Chest / Shoulder')}
                      value={profile.chestCm}
                      min={80}
                      max={120}
                      unit="cm"
                      onValueChange={(v) => updateManualField('chestCm', v)}
                    />
                    <EditorialSlider
                      id="body-hip"
                      label={t('Vòng hông / Đùi', 'Hip / Thigh')}
                      value={profile.hipCm}
                      min={82}
                      max={118}
                      unit="cm"
                      onValueChange={(v) => updateManualField('hipCm', v)}
                    />
                  </div>

                  {/* Highlighted Reference Size Chart */}
                  <div>
                    <p className="mb-2 text-xs font-bold text-[#111111]">
                      {t(
                        'Bảng đối chiếu nhanh (dòng đậm là cỡ phù hợp với bạn)',
                        'Quick Reference Chart (highlighted row matches your build)'
                      )}
                    </p>
                    <div className="overflow-x-auto rounded-2xl border border-[#111111]/10 bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#111111]/10 bg-[#F4F4F5] text-[11px] font-semibold text-[#52525B]">
                          <tr>
                            <th className="px-3 py-2.5">{t('Size Áo', 'Top Size')}</th>
                            <th className="px-3 py-2.5">{t('Chiều cao', 'Height')}</th>
                            <th className="px-3 py-2.5">{t('Cân nặng', 'Weight')}</th>
                            <th className="px-3 py-2.5">{t('Vòng eo', 'Waist')}</th>
                            <th className="px-3 py-2.5">{t('Size Quần', 'Bottom Size')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#111111]/8">
                          {SIZE_CHART_ROWS.map((row) => {
                            const isRowMatch =
                              row.top === topRec.size || row.pant.includes(bottomRec.numericSize);
                            return (
                              <tr
                                key={row.top}
                                className={
                                  isRowMatch
                                    ? 'bg-[#111111] font-semibold text-white'
                                    : 'text-[#111111]'
                                }
                              >
                                <td className="px-3 py-2">{row.top}</td>
                                <td className="px-3 py-2 tabular-nums">{row.height}</td>
                                <td className="px-3 py-2 tabular-nums">{row.weight}</td>
                                <td className="px-3 py-2 tabular-nums">{row.waist}</td>
                                <td className="px-3 py-2 tabular-nums">{row.pant}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Matched Products Gallery with Clean Category Filter Pills */}
        <section className="mt-14 border-t border-[#111111]/12 pt-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#111111]">
                {activeZone === 'top'
                  ? t(`Áo vừa Size ${topRec.size} (${visibleProducts.length} mẫu)`, `Tops in Size ${topRec.size} (${visibleProducts.length} items)`)
                  : activeZone === 'bottom'
                  ? t(`Quần & Váy vừa Size ${bottomRec.numericSize} (${visibleProducts.length} mẫu)`, `Bottoms in Size ${bottomRec.numericSize} (${visibleProducts.length} items)`)
                  : activeZone === 'foot'
                  ? t(`Giày Sneaker vừa EU ${shoeRec.size} (${visibleProducts.length} mẫu)`, `Sneakers in EU ${shoeRec.size} (${visibleProducts.length} pairs)`)
                  : t(`Sản phẩm vừa dáng bạn (${visibleProducts.length} gợi ý)`, `Tailored Matches (${visibleProducts.length} picks)`)}
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                {lang === 'en' ? topRec.reasonEn : topRec.reason}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all' as const, label: t('Tất cả gợi ý (12)', 'All Picks (12)') },
                { id: 'top' as const, label: t(`Áo Size ${topRec.size}`, `Top Size ${topRec.size}`) },
                { id: 'bottom' as const, label: t(`Quần Size ${bottomRec.numericSize}`, `Bottom Size ${bottomRec.numericSize}`) },
                { id: 'foot' as const, label: t(`Giày EU ${shoeRec.size}`, `Shoe EU ${shoeRec.size}`) },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectZone(tab.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    activeZone === tab.id
                      ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                      : 'border-[#111111]/15 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#A1A1AA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <Link
                to="/gia-treo?theo-dang=1"
                className="ml-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#9E1B24]"
              >
                <span>{t('Xem trên Giá treo', 'Browse on Racks')}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {visibleProducts.map((item) => (
              <MatchedProductCard key={`${item.zone}-${item.id}`} item={item} onQuickView={onQuickView} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
