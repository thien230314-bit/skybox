import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, X, Ruler } from 'lucide-react';
import { SNEAKERS, GARMENTS, formatVND } from '../data/atelierData';
import { SneakerItem, Garment } from '../types/atelier';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { useModalScrollLock } from '../hooks/useLenis';
import { WishlistHeartButton } from '../components/ui/WishlistHeartButton';
import {
  DEFAULT_BODY_PROFILE,
  FOOT_WIDTH_CM_MAP,
  FootWidthType,
  inferFootWidthFromCm,
  loadSavedBodyProfile,
  recommendShoeSize,
  saveBodyProfile,
} from '../data/bodyFitData';
import { EditorialSlider } from '../components/ui/kit/EditorialSlider';

type SneakerFilter = 'all' | 'low' | 'mid' | 'wide';

interface SneakerSpec {
  collar: 'mid' | 'low';
  collarLabel: string;
  wideFootFriendly: boolean;
  soleHeight: string;
  weight: string;
  upperMaterial: string;
  toeBoxNote: string;
  pantPairingTip: string;
}

const SNEAKER_SPECS: Record<string, SneakerSpec> = {
  'luka-court-05': {
    collar: 'mid',
    collarLabel: 'Cổ lửng Mid-Top',
    wideFootFriendly: true,
    soleHeight: '+3.8 cm',
    weight: '355g',
    upperMaterial: 'Da hạt Full-Grain & Đệm Air',
    toeBoxNote: 'Mũi rộng thoáng · Hợp chân bè & mu cao',
    pantPairingTip: 'Rất hợp quần Jeans Baggy hoặc Cargo ống rộng phủ nhẹ lên cổ giày.',
  },
  'retro-jordan-low': {
    collar: 'low',
    collarLabel: 'Cổ thấp Low-Top',
    wideFootFriendly: true,
    soleHeight: '+3.5 cm',
    weight: '330g',
    upperMaterial: 'Da Bê Mịn & Đế Cao Su Đúc',
    toeBoxNote: 'Form bè ngang thoải mái cả ngày',
    pantPairingTip: 'Diện đẹp cùng mọi dáng quần: Kaki xếp ly, Jeans suông lẫn quần Short.',
  },
  'obsidian-runner-pro': {
    collar: 'low',
    collarLabel: 'Cổ thấp Runner',
    wideFootFriendly: true,
    soleHeight: '+4.2 cm',
    weight: '295g',
    upperMaterial: 'Lưới Mesh Thoáng Khí & Da Lộn',
    toeBoxNote: 'Vải lưới co giãn êm ngón út',
    pantPairingTip: 'Đế cao +4.2cm tôn chiều cao rõ rệt khi đi cùng quần Cargo hoặc quần Tây ống đứng.',
  },
  'cobalt-high-85': {
    collar: 'mid',
    collarLabel: 'Cổ lửng Mid-Top',
    wideFootFriendly: true,
    soleHeight: '+3.8 cm',
    weight: '365g',
    upperMaterial: 'Da Hạt Cobalt & Đệm Gót Air',
    toeBoxNote: 'Cổ lửng êm mắt cá · Mũi vừa-rộng',
    pantPairingTip: 'Tạo điểm nhấn xanh cobalt nổi bật dưới gấu quần Jeans trơn hoặc Kaki be.',
  },
  'minimal-cream-trainer': {
    collar: 'low',
    collarLabel: 'Cổ thấp Minimal',
    wideFootFriendly: false,
    soleHeight: '+3.2 cm',
    weight: '310g',
    upperMaterial: 'Da Bê Trắng Ngà Monochrome',
    toeBoxNote: 'Ôm gọn bàn chân thon & tiêu chuẩn',
    pantPairingTip: 'Thanh lịch nhất khi phối cùng quần Tây xếp ly xám tro hoặc Kaki trắng kem.',
  },
  'emerald-court-mid': {
    collar: 'mid',
    collarLabel: 'Cổ lửng Mid-Top',
    wideFootFriendly: false,
    soleHeight: '+3.6 cm',
    weight: '350g',
    upperMaterial: 'Da Lộn Forest & Đế Kem Cổ Điển',
    toeBoxNote: 'Đứng form cổ chân · Mũi tiêu chuẩn',
    pantPairingTip: 'Ăn ý tuyệt đối với quần Short kaki sáng màu hoặc quần Cargo xanh rêu.',
  },
};

const DEFAULT_SPEC: SneakerSpec = {
  collar: 'low',
  collarLabel: 'Cổ thấp Low-Top',
  wideFootFriendly: true,
  soleHeight: '+3.5 cm',
  weight: '330g',
  upperMaterial: 'Da & Vải Canvas Cao Cấp',
  toeBoxNote: 'Form tiêu chuẩn thoải mái',
  pantPairingTip: 'Dễ phối cùng quần suông ống đứng hoặc quần short ngày thường.',
};

const SHOE_SIZE_CM_GUIDE: Record<string, string> = {
  '36': '22.6 – 23.0 cm',
  '37': '23.1 – 23.7 cm',
  '38': '23.8 – 24.3 cm',
  '39': '24.4 – 25.0 cm',
  '40': '25.1 – 25.6 cm',
  '41': '25.7 – 26.3 cm',
  '42': '26.4 – 27.0 cm',
  '43': '27.1 – 27.7 cm',
  '44': '27.8 – 28.3 cm',
  '45': '28.4 – 28.9 cm',
  '46': '29.0 – 29.5 cm',
};

interface ShoeArcPageProps {
  embedded?: boolean;
}

function RealCutoutSneaker({
  sneaker,
  isCenter,
  imgRef,
  interactive = true,
}: {
  sneaker: SneakerItem;
  isCenter: boolean;
  imgRef?: React.Ref<HTMLImageElement>;
  interactive?: boolean;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const hovered = useMotionValue(0);

  const springX = useSpring(pointerX, { stiffness: 240, damping: 22, mass: 0.55 });
  const springY = useSpring(pointerY, { stiffness: 240, damping: 22, mass: 0.55 });
  const hoverSpring = useSpring(hovered, { stiffness: 260, damping: 24 });

  const baseRotate = isCenter ? -10 : -7;
  const rotateZ = useTransform(springX, [-1, 1], [baseRotate - 2.5, baseRotate + 2.5]);
  const rotateY = useTransform(springX, [-1, 1], [-12, 12]);
  const rotateX = useTransform(springY, [-1, 1], [9, -9]);
  const hoverLiftY = useTransform(hoverSpring, [0, 1], [isCenter ? -12 : 0, isCenter ? -22 : -8]);
  const hoverScale = useTransform(hoverSpring, [0, 1], [1, isCenter ? 1.045 : 1.03]);
  const shadowX = useTransform(springX, [-1, 1], [10, -10]);
  const shadowScale = useTransform(hoverSpring, [0, 1], [1, 0.9]);
  const shadowOpacity = useTransform(hoverSpring, [0, 1], [isCenter ? 0.92 : 0.62, isCenter ? 0.68 : 0.5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    pointerX.set(Math.max(-1, Math.min(1, nx)));
    pointerY.set(Math.max(-1, Math.min(1, ny)));
    hovered.set(1);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    hovered.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 950 }}
      className="relative flex flex-col items-center select-none"
    >
      <motion.img
        ref={imgRef}
        src={sneaker.cutoutUrl}
        alt={sneaker.name}
        draggable={false}
        style={
          reducedMotion
            ? {
                transform: isCenter ? 'rotate(-10deg) translateY(-12px)' : 'rotate(-7deg)',
              }
            : {
                rotateZ,
                rotateY,
                rotateX,
                y: hoverLiftY,
                scale: hoverScale,
                transformStyle: 'preserve-3d',
              }
        }
        className="block h-auto w-full object-contain drop-shadow-[0_22px_26px_rgba(17, 17, 17,0.18)] will-change-transform"
      />
      {/* Detached elliptical sole shadow reacting dynamically to shoe 3D lift */}
      <motion.div
        aria-hidden="true"
        style={
          reducedMotion
            ? undefined
            : {
                x: shadowX,
                scaleX: shadowScale,
                opacity: shadowOpacity,
              }
        }
        className={`pointer-events-none mt-3 rounded-full bg-[radial-gradient(closest-side,rgba(17, 17, 17,0.34),transparent)] ${
          isCenter ? 'h-6 w-64' : 'h-4 w-48'
        }`}
      />
    </div>
  );
}

// Exact 3D Diagonal Arc coordinates from bottom-left (-1) through center (0) up to top-right (+1, +2, +3)
// matching 00:03 - 00:08 of the TikTok reference video!
const ARC_POSITIONS: Record<
  number,
  { x: number; y: number; scale: number; opacity: number; zIndex: number; blur: number }
> = {
  [-1]: { x: -245, y: 175, scale: 0.45, opacity: 0.88, zIndex: 15, blur: 0.2 },
  [0]: { x: 15, y: 5, scale: 1.18, opacity: 1, zIndex: 35, blur: 0 },
  [1]: { x: 260, y: -95, scale: 0.72, opacity: 0.96, zIndex: 25, blur: 0 },
  [2]: { x: 465, y: -155, scale: 0.46, opacity: 0.78, zIndex: 18, blur: 0.4 },
  [3]: { x: 615, y: -195, scale: 0.28, opacity: 0.52, zIndex: 10, blur: 0.9 },
};

/**
 * Scroll-Pinned Sticky 3D Sneaker Arc (Exact 00:03 - 00:08 + 00:26 in TikTok reference)
 * - Clean cream canvas (`#FFFFFF`) with NO extra top progress bar or thumbnail dock cluttering the top-right
 * - Top-Left: Bold uppercase model title (`LUKA 5`, `AIR JORDAN 12 RETRO`), price, and `Xem chi tiết →`
 * - Center: 5 sneakers along a 3D diagonal arc from bottom-left to top-right with detached elliptical shadows
 * - Bottom-Center: Curved SVG arc scrubber (`< ──•── >`)
 * - Bottom-Right: Minimal 3x3 size grid (`38 .. 46`)
 * - Scroll-pinned track (`300vh`) so scrolling down steps sequentially through all 6 sneakers before moving on
 */
export function ShoeArcPage({ embedded = false }: ShoeArcPageProps) {
  const { addToCart } = useCart();
  const { isDark } = useTheme();
  const { t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();

  const pinTrackRef = useRef<HTMLDivElement>(null);
  const centerShoeRef = useRef<HTMLImageElement>(null);
  const detailShoeRef = useRef<HTMLImageElement>(null);
  const detailDialogRef = useRef<HTMLDivElement>(null);
  const gridShoeRefs = useRef<Record<string, HTMLImageElement | null>>({});

  const savedProfile = useMemo(() => loadSavedBodyProfile(), []);
  const shoeRec = useMemo(
    () => (savedProfile ? recommendShoeSize(savedProfile) : null),
    [savedProfile]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('41');
  const [detailOpen, setDetailOpen] = useState(false);
  useModalScrollLock(detailOpen, detailDialogRef);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'shipping' | 'return' | null>(null);
  const [shoeFilter, setShoeFilter] = useState<SneakerFilter>('all');
  const [footCm, setFootCm] = useState<number>(savedProfile?.footLengthCm ?? 26.0);
  const [footWidth, setFootWidth] = useState<FootWidthType>(savedProfile?.footWidth ?? 'standard');
  const [footWidthCm, setFootWidthCm] = useState<number>(
    FOOT_WIDTH_CM_MAP[savedProfile?.footWidth ?? 'standard']
  );
  const [sizeApplied, setSizeApplied] = useState(false);

  const total = SNEAKERS.length;
  const currentSneaker = SNEAKERS[activeIdx];
  const currentSpec = SNEAKER_SPECS[currentSneaker.id] ?? DEFAULT_SPEC;

  const quickShoeRec = useMemo(() => {
    const rec = recommendShoeSize({
      ...DEFAULT_BODY_PROFILE,
      footLengthCm: footCm,
      footWidth,
    });
    const base = footCm >= 29.0 ? 46 : footCm >= 28.4 ? 45 : rec.baseSize;
    const finalEu = Math.min(46, Math.max(38, base + (footWidth === 'wide' ? 1 : 0)));
    return {
      eu: String(finalEu),
      base,
      wideAdjusted: footWidth === 'wide',
      reason: rec.reason,
    };
  }, [footCm, footWidth]);

  const filteredSneakers = useMemo(() => {
    return SNEAKERS.map((s, idx) => ({ sneaker: s, idx, spec: SNEAKER_SPECS[s.id] ?? DEFAULT_SPEC })).filter(
      ({ spec }) => {
        if (shoeFilter === 'low') return spec.collar === 'low';
        if (shoeFilter === 'mid') return spec.collar === 'mid';
        if (shoeFilter === 'wide') return spec.wideFootFriendly;
        return true;
      }
    );
  }, [shoeFilter]);

  const { scrollYProgress } = useScroll({
    target: pinTrackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (detailOpen) return;
    const idx = Math.min(total - 1, Math.max(0, Math.floor(latest * total * 0.999)));
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      setActivePhotoIdx(0);
    }
  });

  const selectSneakerIndex = (idx: number) => {
    const clamped = ((idx % total) + total) % total;
    setActiveIdx(clamped);
    setActivePhotoIdx(0);

    if (!reducedMotion && pinTrackRef.current) {
      const rect = pinTrackRef.current.getBoundingClientRect();
      const trackTop = window.scrollY + rect.top;
      const scrollableDistance = pinTrackRef.current.offsetHeight - window.innerHeight;
      if (scrollableDistance > 100 && rect.top <= 90 && rect.bottom >= window.innerHeight - 90) {
        const targetY = trackTop + ((clamped + 0.2) / total) * scrollableDistance;
        window.scrollTo(0, targetY);
      }
    }
  };

  const stepArc = (dir: 1 | -1) => {
    selectSneakerIndex(activeIdx + dir);
  };

  useEffect(() => {
    if (!detailOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveIdx((i) => (i + 1) % total);
        setActivePhotoIdx(0);
      }
      if (e.key === 'ArrowLeft') {
        setActiveIdx((i) => (i - 1 + total) % total);
        setActivePhotoIdx(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailOpen, total]);

  const buildVirtualGarment = (sneaker: SneakerItem): Garment => ({
    ...GARMENTS[0],
    id: sneaker.id,
    code: sneaker.code,
    name: sneaker.name,
    subtitle: sneaker.subtitle,
    price: sneaker.price,
    colorway: sneaker.colorway,
    sizes: sneaker.sizes,
    angles: [{ label: 'Chính diện', src: sneaker.cutoutUrl }],
  });

  const handleAddSneaker = (
    originEl?: HTMLElement | null,
    sneakerTarget: SneakerItem = currentSneaker
  ) => {
    const fallbackEl = detailOpen ? detailShoeRef.current : centerShoeRef.current;
    addToCart(buildVirtualGarment(sneakerTarget), selectedSize, false, originEl ?? fallbackEl);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const handleApplyCalculatedSize = () => {
    setSelectedSize(quickShoeRec.eu);
    saveBodyProfile({
      ...(savedProfile ?? DEFAULT_BODY_PROFILE),
      footLengthCm: footCm,
      footWidth,
    });
    setSizeApplied(true);
    window.setTimeout(() => setSizeApplied(false), 1600);
  };

  const handleSelectFootWidthType = (widthType: FootWidthType) => {
    setFootWidth(widthType);
    setFootWidthCm(FOOT_WIDTH_CM_MAP[widthType]);
  };

  const handleFootWidthCmChange = (nextCm: number) => {
    setFootWidthCm(nextCm);
    setFootWidth(inferFootWidthFromCm(nextCm));
  };

  // 9 EU sizes arranged in the exact 3x3 minimal grid shown at bottom-right of 00:03 - 00:08
  const gridSizes = ['38', '39', '40', '41', '42', '43', '44', '45', '46'];

  const stageContent = (
    <div className="relative mx-auto flex h-full w-full max-w-[1600px] flex-col justify-between px-6 py-8 md:px-12 md:py-10">
      {/* Top-Left Focal Title, Price & "Xem chi tiết →" (Exact 00:03 - 00:08 composition) */}
      <div className="relative z-30 max-w-md pt-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSneaker.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {embedded ? (
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-5xl">
                {currentSneaker.name}
              </h2>
            ) : (
              <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-5xl">
                {currentSneaker.name}
              </h1>
            )}
            <p className="mt-2 text-sm font-semibold text-[#111111]/80 dark:text-[#F4F4F5]/90">
              {formatVND(currentSneaker.price)}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setDetailOpen(true)}
                className="inline-flex items-center gap-1.5 border-b border-[#111111]/40 pb-0.5 text-xs font-medium text-[#111111]/80 transition-colors hover:border-[#111111] hover:text-[#111111] dark:border-white/40 dark:text-[#F4F4F5] dark:hover:border-white"
              >
                <span>{t('Xem chi tiết', 'View details')}</span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={() => handleAddSneaker(centerShoeRef.current)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-1.5 text-[11px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9E1B24] dark:bg-[#F4F4F5] dark:!text-[#111111]"
              >
                {justAdded
                  ? t(`✓ Đã thêm Size ${selectedSize}`, `✓ Added Size ${selectedSize}`)
                  : t(`+ Thêm Size ${selectedSize}`, `+ Add Size ${selectedSize}`)}
              </button>

              <WishlistHeartButton
                itemId={currentSneaker.id}
                itemName={currentSneaker.name}
                preferredSize={selectedSize}
                originRef={centerShoeRef}
                size="sm"
              />

              {savedProfile && shoeRec ? (
                <button
                  type="button"
                  onClick={() => setSelectedSize(shoeRec.size)}
                  title={shoeRec.reason}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#9E1B24]/30 bg-[#FFFFFF] px-3 py-1 text-[10.5px] font-medium text-[#9E1B24] transition-all hover:bg-[#9E1B24] hover:text-[#FFFFFF] active:scale-95 dark:bg-[#1D1D24]"
                >
                  <Ruler size={11} />
                  <span>
                    {t(
                      `Gợi ý chân ${savedProfile.footLengthCm.toFixed(1)}cm: EU ${shoeRec.size}`,
                      `Rec ${savedProfile.footLengthCm.toFixed(1)}cm: EU ${shoeRec.size}`
                    )}
                  </span>
                </button>
              ) : (
                <Link
                  to="/chon-theo-dang?vung=foot"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B6B6A] underline underline-offset-4 transition-colors hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white"
                >
                  <Ruler size={12} />
                  <span>{t('Đo chiều dài & bề ngang chân →', 'Measure foot length & width →')}</span>
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Center: 3D Diagonal Arc Sneakers Canvas (00:03 - 00:08) */}
      <div className="relative mx-auto my-auto flex h-[280px] w-full items-center justify-center sm:h-[330px]">
        {SNEAKERS.map((sneaker, idx) => {
          let rel = (idx - activeIdx + total) % total;
          if (rel === total - 1) rel = -1;
          const pos = ARC_POSITIONS[rel];
          if (!pos) return null;

          const isCenter = rel === 0;

          return (
            <motion.div
              key={sneaker.id}
              onClick={() => {
                if (isCenter) setDetailOpen(true);
                else selectSneakerIndex(idx);
              }}
              animate={{
                x: pos.x,
                y: pos.y,
                scale: pos.scale,
                opacity: pos.opacity,
                zIndex: pos.zIndex,
                filter: `blur(${pos.blur}px)`,
              }}
              whileHover={isCenter ? undefined : { y: pos.y - 8, scale: pos.scale * 1.05 }}
              transition={{
                type: 'spring',
                stiffness: 205,
                damping: 24,
                mass: 0.82,
              }}
              className="absolute w-[260px] cursor-pointer sm:w-[340px] will-change-transform"
            >
              <RealCutoutSneaker
                sneaker={sneaker}
                isCenter={isCenter}
                imgRef={isCenter ? centerShoeRef : undefined}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Row: Center Curved Arc Scrubber (< ──•── >) & Bottom-Right 3x3 Size Grid (Exact 00:03 - 00:08) */}
      <div className="relative z-30 flex items-end justify-between">
        {/* Left spacer to keep curved arc scrubber dead-center */}
        <div className="hidden w-36 sm:block">
          <span className="text-[10.5px] font-medium text-[#6B6B6A]">
            0{activeIdx + 1} / 0{total}
          </span>
        </div>

        {/* Bottom-Center Curved Arc Scrubber (< ──•── >) */}
        <div className="mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => stepArc(-1)}
            aria-label={t('Đôi trước', 'Previous sneaker')}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#6B6B6A] transition-colors hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white"
          >
            <ChevronLeft size={14} />
          </button>

          <svg width="160" height="20" viewBox="0 0 160 20" className="overflow-visible">
            <path
              d="M 8 15 Q 80 3 152 15"
              stroke={isDark ? 'rgba(244, 244, 245, 0.28)' : 'rgba(17, 17, 17, 0.22)'}
              strokeWidth="1.75"
              fill="none"
            />
            {SNEAKERS.map((s, idx) => {
              const tPos = idx / (total - 1);
              const cx = 8 + tPos * 144;
              const cy = (1 - tPos) * (1 - tPos) * 15 + 2 * (1 - tPos) * tPos * 3 + tPos * tPos * 15;
              const active = idx === activeIdx;
              return (
                <circle
                  key={s.id}
                  cx={cx}
                  cy={cy}
                  r={active ? 4.5 : 2.5}
                  fill={
                    active
                      ? isDark
                        ? '#F4F4F5'
                        : '#111111'
                      : isDark
                      ? 'rgba(244, 244, 245, 0.42)'
                      : 'rgba(17, 17, 17, 0.28)'
                  }
                  className="cursor-pointer transition-all"
                  onClick={() => selectSneakerIndex(idx)}
                />
              );
            })}
          </svg>

          <button
            type="button"
            onClick={() => stepArc(1)}
            aria-label={t('Đôi tiếp theo', 'Next sneaker')}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#6B6B6A] transition-colors hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Right symmetry spacer (bottom-right kept clean away from floating consultation CTA) */}
        <div className="hidden w-36 sm:block" aria-hidden="true" />
      </div>
    </div>
  );

  return (
    <section
      className={`relative bg-[#FFFFFF] text-[#111111] ${
        embedded ? 'border-t border-[#111111]/10' : 'pt-[58px] md:pt-[76px]'
      }`}
    >
      {/* Scroll-Pinned Track: snappier 175vh when embedded, 220vh on dedicated route */}
      {!reducedMotion ? (
        <div
          ref={pinTrackRef}
          className={`relative ${embedded ? 'h-[175vh]' : 'h-[220vh]'}`}
        >
          <div className="sticky top-[58px] flex h-[calc(100svh-58px)] min-h-[540px] w-full flex-col justify-between overflow-hidden md:top-[76px] md:h-[calc(100svh-76px)]">
            {stageContent}
          </div>
        </div>
      ) : (
        <div className="py-14">{stageContent}</div>
      )}

      {/* EXPANDED SNEAKER DETAIL VIEW */}
      <AnimatePresence>
        {detailOpen && (
          <motion.div
            ref={detailDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={currentSneaker.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center overscroll-contain bg-black/45 p-4 backdrop-blur-sm sm:p-6"
          >
            <div
              data-lenis-prevent
              data-modal-scroll
              onClick={(e) => e.stopPropagation()}
              className="mx-auto grid max-h-[92vh] w-full max-w-5xl grid-cols-1 items-center gap-8 overflow-y-auto overscroll-contain rounded-3xl bg-[#FFFFFF] p-6 shadow-2xl md:grid-cols-12 md:gap-10 md:p-10"
            >
              {/* Left: Large Sneaker Cutout + 4 Angle Thumbnails below (Exact 00:07) */}
              <div className="md:col-span-7">
                <div className="studio-stage relative mx-auto flex h-[280px] w-full max-w-[440px] items-center justify-center overflow-hidden rounded-3xl">
                  {activePhotoIdx === 0 ? (
                    <RealCutoutSneaker
                      sneaker={currentSneaker}
                      isCenter={true}
                      imgRef={detailShoeRef}
                    />
                  ) : (
                    <img
                      ref={detailShoeRef}
                      src={currentSneaker.cutoutUrl}
                      alt={`${currentSneaker.name} góc ${activePhotoIdx + 1}`}
                      style={{
                        transform:
                          activePhotoIdx === 1
                            ? 'scale(1.38) translate(10%, -4%) rotate(-4deg)'
                            : activePhotoIdx === 2
                            ? 'scale(1.42) translate(-12%, 4%) rotate(6deg)'
                            : 'scale(1.55) translate(0%, -12%) rotate(-12deg)',
                      }}
                      className="max-h-full w-auto object-contain drop-shadow-[0_18px_22px_rgba(17, 17, 17,0.18)] transition-transform duration-300"
                    />
                  )}
                </div>

                {/* 4 Small Angle Thumbnails at bottom-left (00:07) */}
                <div className="mt-8 flex items-center justify-center gap-3 md:justify-start">
                  {[
                    { label: 'Chính diện', transform: 'rotate(-8deg)' },
                    { label: 'Góc gót & Đệm Air', transform: 'scale(1.3) translate(10%, 0%) rotate(4deg)' },
                    { label: 'Mũi giày & Dây', transform: 'scale(1.35) translate(-12%, 0%) rotate(-12deg)' },
                    { label: 'Cận chất liệu', transform: 'scale(1.5) translate(0%, -8%) rotate(6deg)' },
                  ].map((angle, i) => (
                    <button
                      key={angle.label}
                      type="button"
                      title={angle.label}
                      onClick={() => setActivePhotoIdx(i)}
                      className={`flex h-12 w-16 items-center justify-center overflow-hidden rounded-xl border p-1 transition-all active:scale-95 ${
                        activePhotoIdx === i
                          ? 'border-[#111111] bg-[#F5F5F4]/80 ring-1 ring-[#111111]'
                          : 'border-[#111111]/15 bg-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={currentSneaker.cutoutUrl}
                        alt={`${currentSneaker.name} ${angle.label}`}
                        style={{ transform: angle.transform }}
                        className="max-h-full w-auto object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Title, Price, 3x3 Size Matrix, Solid CTA Pill & Shipping/Returns Accordions (Exact 00:07 & 00:26) */}
              <div className="mx-auto w-full max-w-sm md:col-span-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6A]">
                      ĐÔI 0{activeIdx + 1} / 0{total}
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-4xl">
                      {currentSneaker.name}
                    </h2>
                    <p className="mt-1.5 text-sm font-semibold text-[#111111]/80">
                      {formatVND(currentSneaker.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIdx((i) => (i - 1 + total) % total);
                        setActivePhotoIdx(0);
                      }}
                      aria-label="Đôi trước"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111]/15 hover:bg-[#111111] hover:text-[#FFFFFF]"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIdx((i) => (i + 1) % total);
                        setActivePhotoIdx(0);
                      }}
                      aria-label="Đôi tiếp theo"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111]/15 hover:bg-[#111111] hover:text-[#FFFFFF]"
                    >
                      <ChevronRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailOpen(false)}
                      aria-label="Đóng"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111]/15 hover:bg-[#111111] hover:text-[#FFFFFF]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {/* 3x3 Outlined Size Matrix (38..46) exactly like 00:07 */}
                <div className="mt-6 grid grid-cols-3 gap-2">
                  {gridSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border py-2.5 text-xs font-medium transition-all active:scale-95 ${
                        selectedSize === size
                          ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                          : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                {/* Primary Pill CTA ("Thêm vào giỏ" / "Select a size" at 00:07) */}
                <div className="mt-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAddSneaker(detailShoeRef.current)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] py-3.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9E1B24]"
                  >
                    {justAdded ? (
                      <>
                        <Check size={14} />
                        <span>{t(`Đã thêm vào giỏ — Size ${selectedSize}`, `Added to Cart — Size ${selectedSize}`)}</span>
                      </>
                    ) : (
                      <span>{t(`Thêm vào giỏ — Size ${selectedSize}`, `Add to Cart — Size ${selectedSize}`)}</span>
                    )}
                  </button>
                  <WishlistHeartButton
                    itemId={currentSneaker.id}
                    itemName={currentSneaker.name}
                    preferredSize={selectedSize}
                    originRef={detailShoeRef}
                    size="lg"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setDetailOpen(false)}
                  className="mt-3 text-xs font-medium text-[#6B6B6A] hover:text-[#111111]"
                >
                  {t('← Quay lại vòng cung giày', '← Back to sneaker arc')}
                </button>

                {/* Description + Shipping / Return & Refund Accordions (shown at 00:26) */}
                <p className="mt-5 border-t border-[#111111]/12 pt-4 text-xs leading-relaxed text-[#6B6B6A]">
                  {currentSneaker.description}
                </p>

                <div className="mt-4 divide-y divide-[#111111]/12 border-t border-[#111111]/12 text-xs">
                  <div className="py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')
                      }
                      className="flex w-full items-center justify-between font-medium text-[#111111]"
                    >
                      <span>{t('Vận chuyển & Giao hàng', 'Shipping & Delivery')}</span>
                      <span>{openAccordion === 'shipping' ? '−' : '+'}</span>
                    </button>
                    {openAccordion === 'shipping' && (
                      <p className="mt-1.5 text-[#6B6B6A]">
                        {t(
                          'Giao hỏa tốc 2 giờ tại nội thành Sài Gòn & Hà Nội. Miễn phí vận chuyển toàn quốc.',
                          '2-hour express delivery in Saigon & Hanoi. Free nationwide standard shipping.'
                        )}
                      </p>
                    )}
                  </div>
                  <div className="py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion(openAccordion === 'return' ? null : 'return')
                      }
                      className="flex w-full items-center justify-between font-medium text-[#111111]"
                    >
                      <span>{t('Đổi size & Hoàn trả', 'Size Exchange & Returns')}</span>
                      <span>{openAccordion === 'return' ? '−' : '+'}</span>
                    </button>
                    {openAccordion === 'return' && (
                      <p className="mt-1.5 text-[#6B6B6A]">
                        {t(
                          'Hỗ trợ đổi size tận nhà miễn phí trong vòng 14 ngày kể từ khi nhận giày.',
                          'Complimentary 14-day home size exchange from delivery date.'
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Size Finder + 6-Sneaker Comparison & Filtered Collection below the 3D Scroll Arc */}
      {!embedded && (
        <div className="mx-auto max-w-[1440px] space-y-20 border-t border-[#111111]/10 px-6 pb-24 pt-16 md:px-12">
          {/* SECTION A: Quick Shoe Size Finder & 6-Sneaker Spec Comparison */}
          <div className="rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col justify-between gap-3 border-b border-[#111111]/10 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#9E1B24]">
                  {t('CHỌN CỠ CHUẨN XÁC · SO SÁNH NHANH', 'EXACT SIZING · QUICK COMPARISON')}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#111111] sm:text-3xl">
                  {t('Chọn Size Chân & So Sánh 6 Đôi Sneaker', 'Find Your EU Size & Compare All 6 Sneakers')}
                </h2>
              </div>
              <p className="max-w-md text-xs text-[#6B7280]">
                {t(
                  'Kéo chiều dài bàn chân để quy đổi nhanh cỡ EU, sau đó bấm chọn trực tiếp đôi hợp dáng chân bạn nhất.',
                  'Adjust your foot length in cm to calculate your EU size, then click any row to inspect that sneaker.'
                )}
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left 5 cols: Foot cm + Foot Width Calculator */}
              <div className="space-y-5 rounded-3xl border border-[#111111]/8 bg-white p-5 sm:p-6 lg:col-span-5">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] px-4 py-3.5">
                  <div>
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
                      {t('Size Giày Đề Xuất', 'Recommended Size')}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-[#52525B]">
                      {footCm.toFixed(1)} cm ·{' '}
                      {footWidth === 'wide'
                        ? t('Chân bè (+1 size)', 'Wide (+1 size)')
                        : footWidth === 'slim'
                        ? t('Chân thon', 'Slim')
                        : t('Tiêu chuẩn', 'Standard')}
                    </span>
                  </div>
                  <span
                    data-testid="quick-shoe-eu"
                    className="font-display text-3xl font-extrabold tracking-tight tabular-nums text-[#111111]"
                  >
                    EU {quickShoeRec.eu}
                  </span>
                </div>

                <EditorialSlider
                  id="shoe-arc-foot-cm"
                  label={t('Chiều dài bàn chân', 'Foot Length')}
                  hint={t('gót đến ngón dài nhất', 'heel to longest toe')}
                  value={footCm}
                  min={22.5}
                  max={29.0}
                  step={0.1}
                  unit="cm"
                  quickValues={[24.0, 25.0, 26.0, 27.0, 28.0]}
                  onValueChange={setFootCm}
                />

                <EditorialSlider
                  id="shoe-arc-foot-width-cm"
                  label={t('Bề ngang bàn chân', 'Foot Width')}
                  hint={t('đo phần rộng nhất mu chân', 'across widest forefoot')}
                  value={footWidthCm}
                  min={8.6}
                  max={11.4}
                  step={0.1}
                  unit="cm"
                  quickValues={[9.2, 9.9, 10.8]}
                  onValueChange={handleFootWidthCmChange}
                />

                <div>
                  <p className="mb-2 text-xs font-semibold text-[#52525B]">
                    {t('Chọn nhanh dáng bàn chân (kéo thanh bề ngang tương ứng):', 'Quick-pick foot shape (syncs width slider):')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'slim' as const, label: t('Chân thon', 'Slim Fit') },
                      { id: 'standard' as const, label: t('Bình thường', 'Standard') },
                      { id: 'wide' as const, label: t('Chân bè / Mu cao (+1)', 'Wide / High Instep (+1)') },
                    ].map((opt) => {
                      const active = footWidth === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectFootWidthType(opt.id)}
                          className={`min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                            active
                              ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                              : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[11.5px] leading-relaxed text-[#6B7280]">
                  {t(
                    quickShoeRec.wideAdjusted
                      ? `Bàn chân ${footCm.toFixed(1)}cm (chuẩn EU ${quickShoeRec.base}), cộng thêm +1 thành EU ${quickShoeRec.eu} để phần mũi ngón út & mu chân thoải mái nhất.`
                      : `Bàn chân ${footCm.toFixed(1)}cm phù hợp chuẩn EU ${quickShoeRec.eu}, dư nhẹ khoảng 0.5cm đầu ngón khi di chuyển cả ngày.`,
                    `Foot length ${footCm.toFixed(1)}cm maps to EU ${quickShoeRec.eu}${quickShoeRec.wideAdjusted ? ' (with +1 wide-foot comfort allowance)' : ''}.`
                  )}
                </p>

                <button
                  type="button"
                  onClick={handleApplyCalculatedSize}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#9E1B24] active:scale-[0.98]"
                >
                  {sizeApplied ? (
                    <>
                      <Check size={14} />
                      <span>{t(`Đã chọn sẵn EU ${quickShoeRec.eu}`, `Applied EU ${quickShoeRec.eu}`)}</span>
                    </>
                  ) : (
                    <>
                      <Ruler size={14} />
                      <span>{t(`Áp dụng EU ${quickShoeRec.eu} để chọn mua`, `Apply EU ${quickShoeRec.eu} Size`)}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Right 7 cols: 6-Sneaker Quick Comparison Table */}
              <div className="overflow-hidden rounded-3xl border border-[#111111]/8 bg-white lg:col-span-7">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="border-b border-[#111111]/10 bg-[#F4F4F5] text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#52525B]">
                      <tr>
                        <th className="px-4 py-3">{t('Mẫu Sneaker', 'Sneaker Model')}</th>
                        <th className="px-3 py-3">{t('Cổ giày', 'Collar')}</th>
                        <th className="px-3 py-3">{t('Độ cao đế', 'Sole Lift')}</th>
                        <th className="px-3 py-3">{t('Trọng lượng', 'Weight')}</th>
                        <th className="px-4 py-3">{t('Phom mũi', 'Toe Box Fit')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#111111]/8">
                      {SNEAKERS.map((s, sIdx) => {
                        const spec = SNEAKER_SPECS[s.id] ?? DEFAULT_SPEC;
                        const isSelected = activeIdx === sIdx;
                        return (
                          <tr
                            key={s.id}
                            onClick={() => selectSneakerIndex(sIdx)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[#111111] text-white dark:bg-[#F4F4F5] dark:!text-[#111111]'
                                : 'text-[#111111] hover:bg-[#F5F5F4] dark:text-[#F4F4F5]'
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] p-1">
                                  <img src={s.cutoutUrl} alt={s.name} className="max-h-full w-auto object-contain" />
                                </div>
                                <div className="min-w-0">
                                  <span
                                    className={`block truncate font-bold ${
                                      isSelected ? 'text-white dark:!text-[#111111]' : ''
                                    }`}
                                  >
                                    {s.name}
                                  </span>
                                  <span
                                    className={`block text-[11px] tabular-nums ${
                                      isSelected
                                        ? 'text-white/75 dark:!text-[#111111]/75'
                                        : 'text-[#6B7280] dark:text-[#A1A1AA]'
                                    }`}
                                  >
                                    {formatVND(s.price)}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 font-medium">
                              {spec.collar === 'mid' ? t('Cổ lửng', 'Mid-Top') : t('Cổ thấp', 'Low-Top')}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 font-semibold tabular-nums">
                              {spec.soleHeight}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 tabular-nums">{spec.weight}</td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                  spec.wideFootFriendly
                                    ? isSelected
                                      ? 'bg-white/15 text-white dark:bg-[#111111]/10 dark:!text-[#111111]'
                                      : 'bg-[#9E1B24]/10 text-[#9E1B24]'
                                    : isSelected
                                    ? 'bg-white/15 text-white/90 dark:bg-[#111111]/10 dark:!text-[#111111]/80'
                                    : 'bg-[#F4F4F5] text-[#52525B]'
                                }`}
                              >
                                {spec.wideFootFriendly
                                  ? t('Hợp chân bè', 'Wide-Foot OK')
                                  : t('Form ôm gọn', 'Slim Profile')}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION B: Filtered Sneaker Grid & Technical Anatomy Panel */}
          <div>
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111111] sm:text-3xl">
                  {t(`Bộ Sưu Tập Sneaker (${filteredSneakers.length})`, `Sneaker Collection (${filteredSneakers.length})`)}
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {t(
                    'Lọc theo độ cao cổ giày hoặc phom mũi rộng dành riêng cho bàn chân bè Việt.',
                    'Filter by collar height or wide-foot toe box tailored for Vietnamese sizing.'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all' as const, label: t(`Tất cả (${SNEAKERS.length})`, `All (${SNEAKERS.length})`) },
                  { id: 'low' as const, label: t('Cổ thấp · Dễ phối', 'Low-Top · Everyday') },
                  { id: 'mid' as const, label: t('Cổ lửng · Mid-Top', 'Mid-Top Collar') },
                  { id: 'wide' as const, label: t('Hợp chân bè / Mu cao', 'Wide-Foot Friendly') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setShoeFilter(tab.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      shoeFilter === tab.id
                        ? 'border-[#111111] bg-[#111111] text-white dark:border-[#F4F4F5] dark:bg-[#F4F4F5] dark:!text-[#111111]'
                        : 'border-[#111111]/15 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111] dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left 7 Cols: Filtered Sneaker Cutout Grid */}
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:col-span-7">
                {filteredSneakers.map(({ sneaker: s, idx, spec }) => (
                  <motion.div
                    key={s.id}
                    whileHover={reducedMotion ? undefined : { y: -4 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    className={`group flex flex-col items-center rounded-3xl border p-5 text-left transition-all ${
                      idx === activeIdx
                        ? 'border-[#111111] bg-[#FAFAFA] shadow-xs'
                        : 'border-[#111111]/8 bg-white opacity-95 hover:border-[#111111]/25 hover:opacity-100'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIdx(idx);
                        setDetailOpen(true);
                      }}
                      className="flex w-full flex-col items-center text-left"
                    >
                      <div className="flex h-44 w-full items-center justify-center p-2">
                        <img
                          ref={(el) => {
                            gridShoeRefs.current[s.id] = el;
                          }}
                          src={s.cutoutUrl}
                          alt={s.name}
                          className="max-h-full w-auto -rotate-6 object-contain drop-shadow-[0_16px_20px_rgba(17,17,17,0.16)] transition-all duration-300 group-hover:-translate-y-2 group-hover:-rotate-12 group-hover:scale-105 group-hover:drop-shadow-[0_24px_26px_rgba(17,17,17,0.22)]"
                        />
                      </div>
                      <div className="mt-2 h-3 w-36 rounded-full bg-[radial-gradient(closest-side,rgba(17,17,17,0.24),transparent)] transition-transform duration-300 group-hover:scale-90" />
                      <div className="mt-3 flex w-full items-center justify-between gap-2">
                        <p className="font-display text-sm font-bold uppercase text-[#111111]">
                          {s.name}
                        </p>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-[#111111]">
                          {formatVND(s.price)}
                        </span>
                      </div>
                      <div className="mt-2 flex w-full flex-wrap gap-1.5 text-[10.5px]">
                        <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-medium text-[#52525B]">
                          {spec.collarLabel}
                        </span>
                        <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-medium text-[#52525B]">
                          Đế {spec.soleHeight}
                        </span>
                        <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 font-medium text-[#52525B]">
                          {spec.wideFootFriendly ? 'Hợp chân bè' : 'Form ôm gọn'}
                        </span>
                      </div>
                    </button>

                    <div className="mt-4 flex w-full items-center justify-between gap-2 border-t border-[#111111]/8 pt-3">
                      <button
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className="text-[11px] font-semibold text-[#52525B] hover:text-[#111111]"
                      >
                        {idx === activeIdx ? t('Đang xem chi tiết', 'Inspecting Specs') : t('Xem thông số', 'View Specs')}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <WishlistHeartButton
                          itemId={s.id}
                          itemName={s.name}
                          preferredSize={selectedSize}
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveIdx(idx);
                            handleAddSneaker(gridShoeRefs.current[s.id], s);
                          }}
                          className="rounded-full border border-[#111111]/20 bg-white px-3.5 py-1.5 text-[10.5px] font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                        >
                          {t(`+ Thêm size ${selectedSize}`, `+ Add Size ${selectedSize}`)}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Right 5 Cols: Sticky Quick-Buy & Technical Anatomy Panel */}
              <div className="lg:col-span-5">
                <div className="sticky top-28 rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-6">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                        ĐANG CHỌN · {currentSneaker.code}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-[#111111]">
                        {currentSneaker.name}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-[#111111]/80">
                        {formatVND(currentSneaker.price)}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#111111] px-2.5 py-1 text-[10.5px] font-semibold text-white">
                      {currentSpec.collarLabel}
                    </span>
                  </div>

                  {/* Live Size -> Foot Length Readout */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#111111]/8 bg-white px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-[#111111]">
                      EU {selectedSize}: {SHOE_SIZE_CM_GUIDE[selectedSize] ?? '25.5 – 26.5 cm'}
                    </span>
                    <Link
                      to="/chon-theo-dang?vung=foot"
                      className="font-semibold text-[#9E1B24] underline underline-offset-4 hover:text-[#111111]"
                    >
                      Chân bè nên +1 size
                    </Link>
                  </div>

                  <div className="mt-4 grid grid-cols-6 gap-1.5">
                    {currentSneaker.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-xl border bg-white py-2 text-xs font-semibold transition-all active:scale-95 ${
                          selectedSize === size
                            ? 'border-[#111111] !bg-[#111111] text-[#FFFFFF]'
                            : 'border-[#111111]/15 hover:border-[#111111]'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddSneaker(gridShoeRefs.current[currentSneaker.id])}
                    className="mt-4 w-full rounded-full bg-[#111111] py-3 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#9E1B24]"
                  >
                    {justAdded ? `✓ Đã thêm size ${selectedSize}` : `Thêm vào giỏ hàng · EU ${selectedSize}`}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDetailOpen(true)}
                    className="mt-2.5 w-full rounded-full border border-[#111111]/20 bg-white py-3 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
                  >
                    Xem 4 góc cận &amp; đặt mua nhanh
                  </button>

                  {/* 4-Box Technical Anatomy Spec Grid */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#111111]/10 pt-5 text-xs">
                    <div className="rounded-2xl border border-[#111111]/8 bg-white p-3">
                      <span className="block text-[10px] font-semibold uppercase text-[#6B7280]">
                        Độ cao đế
                      </span>
                      <span className="mt-0.5 block font-bold text-[#111111]">
                        {currentSpec.soleHeight}
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[#111111]/8 bg-white p-3">
                      <span className="block text-[10px] font-semibold uppercase text-[#6B7280]">
                        Trọng lượng
                      </span>
                      <span className="mt-0.5 block font-bold text-[#111111]">
                        {currentSpec.weight} / chiếc
                      </span>
                    </div>
                    <div className="col-span-2 rounded-2xl border border-[#111111]/8 bg-white p-3">
                      <span className="block text-[10px] font-semibold uppercase text-[#6B7280]">
                        Chất liệu thân giày
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#111111]">
                        {currentSpec.upperMaterial}
                      </span>
                    </div>
                    <div className="col-span-2 rounded-2xl border border-[#111111]/8 bg-white p-3">
                      <span className="block text-[10px] font-semibold uppercase text-[#6B7280]">
                        Độ rộng mũi &amp; Gợi ý phối
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#111111]">
                        {currentSpec.toeBoxNote}
                      </span>
                      <span className="mt-1 block text-[11px] text-[#6B7280]">
                        {currentSpec.pantPairingTip}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
