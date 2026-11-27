import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { GARMENTS, SHOP_SHELVES, SNEAKERS, ShopShelfConfig, formatVND } from '../data/atelierData';
import { Garment, GenderGroup, RackGroup } from '../types/atelier';
import { CutoutGarment } from '../components/ui/CutoutGarment';
import { ProductCard } from '../components/ui/ProductCard';
import { WishlistHeartButton } from '../components/ui/WishlistHeartButton';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { useModalScrollLock } from '../hooks/useLenis';
import { getBaseGarmentId, resolveGarmentVariant } from '../utils/variantHelper';
import { localizeCatalogText, localizeGarment } from '../utils/catalogI18n';

interface RackPageProps {
  onQuickView: (garment: Garment) => void;
  embedded?: boolean;
}

type ShelfFilter = 'all' | 'top-all' | 'dress-skirt-all' | 'bottom-all' | RackGroup;
type GenderFilter = 'all' | 'nam' | 'nu' | 'unisex';
type GridSort = 'default' | 'price-asc' | 'price-desc';

const DRESS_SKIRT_GROUPS: RackGroup[] = ['nu-dam', 'nu-chan-vay'];
const PANTS_GROUPS: RackGroup[] = ['nu-quan-dai', 'quan-dai', 'jeans-cargo', 'quan-short'];

const SUB_SHELF_LABELS: Record<RackGroup, string> = {
  'so-mi': 'Sơ mi Nam',
  'nu-so-mi': 'Sơ mi & Áo kiểu Nữ',
  'thun-ni': 'Thun & Phông',
  'ni-cardigan': 'Áo nỉ Sweatshirt',
  'hoodie': 'Hoodie',
  'ao-khoac': 'Khoác Nam',
  'nu-len-khoac': 'Cardigan Len Nữ',
  'nu-dam': 'Đầm & Váy liền Nữ',
  'nu-chan-vay': 'Chân váy Midi Nữ',
  'nu-quan-dai': 'Quần Palazzo & Loe Nữ',
  'quan-dai': 'Tây & Kaki Nam',
  'jeans-cargo': 'Jeans & Cargo Nam',
  'quan-short': 'Short Ngắn',
};

const SUB_SHELF_LABELS_EN: Record<RackGroup, string> = {
  'so-mi': "Men's Shirts",
  'nu-so-mi': "Women's Blouses & Shirts",
  'thun-ni': 'Tees & Polos',
  'ni-cardigan': 'Crewneck Sweatshirts',
  'hoodie': 'Hoodies',
  'ao-khoac': "Men's Outerwear",
  'nu-len-khoac': "Women's Knit Cardigans",
  'nu-dam': "Women's Midi & Long Dresses",
  'nu-chan-vay': "Women's Pleated Midi Skirts",
  'nu-quan-dai': "Women's Palazzo & Flared Pants",
  'quan-dai': "Men's Tailored & Chino Pants",
  'jeans-cargo': "Men's Jeans & Cargo",
  'quan-short': 'Shorts',
};

const SHELF_TITLES_EN: Record<RackGroup, string> = {
  'so-mi': "Rack 01 · Men's Oxford & Linen Shirts",
  'nu-so-mi': "Rack 06 · Women's Silk & Poplin Shirts",
  'thun-ni': 'Rack 02 · Boxy Tees & Heavy Pima Polos',
  'ni-cardigan': 'Rack 04 · Heavy Fleece Crewneck Sweatshirts',
  'hoodie': 'Rack 03 · Pullover & Zip Hoodies',
  'ao-khoac': "Rack 05 · Men's Tailored Field & Workwear Jackets",
  'nu-len-khoac': "Rack 07 · Women's Fine Ribbed Knit Cardigans",
  'nu-dam': "Rack 08 · Women's Long & Midi Dresses",
  'nu-chan-vay': "Rack 09 · Women's A-Line Pleated Midi Skirts",
  'nu-quan-dai': "Rack 10 · Women's Wide-Leg Palazzo & Flared Trousers",
  'quan-dai': "Rack 11 · Men's Pleated Trousers & Chinos",
  'jeans-cargo': "Rack 12 · Men's Selvedge Denim & Cargo Pants",
  'quan-short': 'Rack 13 · Tailored Above-Knee Shorts',
};

function BText({ vi, en }: { vi: string; en: string }) {
  const { t } = useLanguage();
  return <>{t(vi, en)}</>;
}

const GRID_COLOR_FILTERS = [
  { id: 'all', label: 'Tất cả màu', enLabel: 'All colors', match: () => true },
  { id: 'black', label: 'Đen / Than', enLabel: 'Black / Charcoal', hex: '#18181A', match: (s: string) => s.includes('đen') || s.includes('nocturne') || s.includes('noir') },
  { id: 'cream', label: 'Trắng / Kem / Be', enLabel: 'White / Cream / Sand', hex: '#E5DFD2', match: (s: string) => s.includes('kem') || s.includes('trắng') || s.includes('be') || s.includes('sữa') },
  { id: 'pastel', label: 'Hồng / Nâu Trà', enLabel: 'Blush / Espresso', hex: '#DDB8BA', match: (s: string) => s.includes('hồng') || s.includes('dusty') || s.includes('nâu') || s.includes('đỏ') || s.includes('cherry') },
  { id: 'blue', label: 'Xanh Navy / Pastel', enLabel: 'Navy / Slate Blue', hex: '#4B6B8A', match: (s: string) => s.includes('xanh') || s.includes('navy') || s.includes('chàm') || s.includes('pastel') },
  { id: 'olive', label: 'Xanh Rêu / Sage', enLabel: 'Olive / Sage Green', hex: '#556B52', match: (s: string) => s.includes('rêu') || s.includes('olive') || s.includes('sage') || s.includes('bạc hà') },
];

function getGenderBadgeLabel(gender: GenderGroup | undefined, isEn = false): string {
  if (gender === 'unisex') return isEn ? 'Unisex · Men & Women' : 'Nam & Nữ đều mặc được';
  if (gender === 'nu') return isEn ? "Women's Fit" : 'Phom Nữ';
  return isEn ? "Men's Fit" : 'Phom Nam';
}

const RACK_SPRING = { type: 'spring' as const, stiffness: 255, damping: 24, mass: 0.72 };

function getRackPushX(
  index: number,
  hoveredIndex: number | null,
  totalItems = 12,
  isBottom = false
): number {
  if (hoveredIndex === null || totalItems <= 1) return 0;

  // Hard physical rod stoppers: outermost hooks (0 and totalItems-1) can shift outward by at most endStop px
  // so their outer sleeves/legs NEVER cross the left or right vertical steel rack posts.
  const endStop = isBottom ? 20 : 22;
  const maxCompressPerSlot = isBottom ? 13 : 14;
  const targetGap = isBottom ? 66 : 72;
  const edgeInwardShift = isBottom ? 32 : 36;

  // 1. Compute how much the hovered item itself shifts inward when near the left or right post
  let hoverShift = 0;
  if (hoveredIndex === 0) {
    hoverShift = edgeInwardShift;
  } else if (hoveredIndex === totalItems - 1) {
    hoverShift = -edgeInwardShift;
  } else {
    const leftIntervals = Math.max(0, hoveredIndex - 1);
    const rightIntervals = Math.max(0, totalItems - 2 - hoveredIndex);
    const leftCapacity = endStop + leftIntervals * maxCompressPerSlot;
    const rightCapacity = endStop + rightIntervals * maxCompressPerSlot;

    if (leftCapacity < targetGap) {
      hoverShift = targetGap - leftCapacity;
    } else if (rightCapacity < targetGap) {
      hoverShift = -(targetGap - rightCapacity);
    }
  }

  if (index === hoveredIndex) {
    return Math.round(hoverShift);
  }

  // 2. Left side of hovered item (0 <= index < hoveredIndex): accordion compression against left stopper (-endStop)
  if (index < hoveredIndex) {
    if (hoveredIndex === 1) {
      // Only index 0 is to the left: it slides to the left physical stopper and stops
      return -endStop;
    }
    const nearLeftTarget = hoverShift - targetGap;
    const farLeftStop = -endStop;
    // Normalized position t in [0, 1] from index=0 (t=0 -> farLeftStop) to index=hoveredIndex-1 (t=1 -> nearLeftTarget)
    const t = index / (hoveredIndex - 1);
    const eased = Math.pow(t, 1.15);
    return Math.round(farLeftStop + (nearLeftTarget - farLeftStop) * eased);
  }

  // 3. Right side of hovered item (hoveredIndex < index <= totalItems - 1): accordion compression against right stopper (+endStop)
  if (hoveredIndex === totalItems - 2) {
    // Only the last hanger is to the right: it slides to the right physical stopper and stops
    return endStop;
  }
  const nearRightTarget = hoverShift + targetGap;
  const farRightStop = endStop;
  // Normalized position t in [0, 1] from index=hoveredIndex+1 (t=0 -> nearRightTarget) to index=totalItems-1 (t=1 -> farRightStop)
  const t = (index - (hoveredIndex + 1)) / (totalItems - 1 - (hoveredIndex + 1));
  const eased = 1 - Math.pow(1 - t, 1.15);
  return Math.round(nearRightTarget + (farRightStop - nearRightTarget) * eased);
}

interface ShopRackRailProps {
  shelf: ShopShelfConfig;
  items: Garment[];
  isModalOpen: boolean;
  pickedId: string;
  reducedMotion: boolean;
  preferWomensView?: boolean;
  onSelect: (garment: Garment, shelfKind: 'top' | 'bottom', groupItems: Garment[]) => void;
  onPickForOutfit: (garment: Garment, shelfKind: 'top' | 'bottom', openMirror?: boolean, variantIdx?: number) => void;
  onQuickAddSize: (garment: Garment, size: string) => void;
}

const ShopRackRail = React.memo(function ShopRackRail({
  shelf,
  items,
  isModalOpen,
  pickedId,
  reducedMotion,
  preferWomensView = false,
  onSelect,
  onPickForOutfit,
  onQuickAddSize,
}: ShopRackRailProps) {
  const { lang } = useLanguage();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number>(0);
  const [hoverFrame, setHoverFrame] = useState(0);
  const [sway, setSway] = useState(0);
  const [previewVariants, setPreviewVariants] = useState<Record<string, number>>({});
  const [quickAddedTag, setQuickAddedTag] = useState<string | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const lastPointerRef = useRef<{ x: number; t: number } | null>(null);
  const decayTimerRef = useRef<number | null>(null);

  const isDress = shelf.id === 'nu-dam';
  const isBottom = isDress ? false : shelf.kind === 'bottom';
  const safeFocusIdx = Math.min(focusedIdx, Math.max(0, items.length - 1));
  const activeIdx = hoveredIdx !== null ? hoveredIdx : safeFocusIdx;
  const activeHover = hoveredIdx !== null ? items[hoveredIdx] : null;
  const baseDockGarment = items[activeIdx] ?? items[0] ?? null;
  const dockVariantIdx = baseDockGarment ? previewVariants[baseDockGarment.id] ?? 0 : 0;
  const dockGarment = useMemo(
    () => (baseDockGarment ? localizeGarment(resolveGarmentVariant(baseDockGarment, dockVariantIdx), lang) : null),
    [baseDockGarment, dockVariantIdx, lang]
  );
  const dockFrames = useMemo(() => {
    if (!dockGarment) return [];
    const src =
      preferWomensView && dockGarment.womensModelAngles?.length
        ? dockGarment.womensModelAngles
        : dockGarment.angles;
    return src.slice(0, 3);
  }, [dockGarment, preferWomensView]);

  useEffect(() => {
    setFocusedIdx(0);
    setHoveredIdx(null);
    setHoverFrame(0);
  }, [shelf.id]);

  // Keep dock synced with hovered item and auto-play 2-3 photos when hovered
  useEffect(() => {
    if (hoveredIdx !== null) {
      setFocusedIdx(hoveredIdx);
    }
    setHoverFrame(0);
  }, [hoveredIdx]);

  useEffect(() => {
    if (!activeHover || dockFrames.length <= 1 || isModalOpen) return;
    const kick = window.setTimeout(() => {
      setHoverFrame((prev) => (prev === 0 ? 1 : (prev + 1) % dockFrames.length));
    }, 320);
    const timer = window.setInterval(() => {
      setHoverFrame((prev) => (prev + 1) % dockFrames.length);
    }, 950);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(timer);
    };
  }, [activeHover, dockFrames.length, isModalOpen]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isModalOpen || items.length === 0) return;
      if (railRef.current) {
        const rect = railRef.current.getBoundingClientRect();
        const relX = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
        const rawSlot = relX * items.length;
        if (
          hoveredIdx === null ||
          rawSlot < hoveredIdx - 0.15 ||
          rawSlot > hoveredIdx + 1.15
        ) {
          const idx = Math.max(0, Math.min(items.length - 1, Math.floor(rawSlot)));
          if (idx !== hoveredIdx) setHoveredIdx(idx);
        }
      }
      if (reducedMotion) return;
      const now = performance.now();
      if (lastPointerRef.current) {
        const dx = e.clientX - lastPointerRef.current.x;
        const dt = Math.max(8, now - lastPointerRef.current.t);
        setSway(Math.max(-3.2, Math.min(3.2, -(dx / dt) * 1.45)));
      }
      lastPointerRef.current = { x: e.clientX, t: now };
      if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);
      decayTimerRef.current = window.setTimeout(() => setSway(0), 90);
    },
    [isModalOpen, items.length, hoveredIdx, reducedMotion]
  );

  const stepFocus = (delta: number) => {
    if (items.length === 0) return;
    const next = (activeIdx + delta + items.length) % items.length;
    setFocusedIdx(next);
    setHoveredIdx(next);
  };

  const handleQuickAdd = (garment: Garment, size: string) => {
    onQuickAddSize(garment, size);
    const key = `${garment.id}-${size}`;
    setQuickAddedTag(key);
    window.setTimeout(() => {
      setQuickAddedTag((curr) => (curr === key ? null : curr));
    }, 1300);
  };

  return (
    <div
      data-fly-scope
      onMouseLeave={() => {
        if (!isModalOpen) {
          setHoveredIdx(null);
          setSway(0);
        }
      }}
      className="studio-alcove rack-shelf-perf relative isolate overflow-hidden rounded-3xl border border-[#111111]/8 px-2.5 py-6 shadow-[0_14px_38px_rgba(17,17,17,0.04)] sm:px-6 sm:py-7"
    >
      {/* Shelf Header + Gender/Unisex Tag + Stepper Arrows */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs sm:px-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-bold text-white">
            {items.length} <BText vi="mẫu" en="items" />
          </span>
          <span className="font-display text-sm font-bold text-[#111111] sm:text-base">
            <BText vi={shelf.title} en={SHELF_TITLES_EN[shelf.id] ?? shelf.title} />
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              shelf.gender === 'unisex'
                ? 'bg-[#111111]/8 text-[#111111]'
                : shelf.gender === 'nu'
                ? 'bg-[#FFF5F6] text-[#9E1B24]'
                : 'bg-[#F4F4F5] text-[#52525B]'
            }`}
          >
            <BText
              vi={getGenderBadgeLabel(shelf.gender, false)}
              en={getGenderBadgeLabel(shelf.gender, true)}
            />
          </span>
        </div>
        <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
          {dockGarment && (
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111111] ring-1 ring-black/8 sm:px-3 sm:text-[11.5px]">
              <span className="max-w-[130px] truncate sm:max-w-none">{dockGarment.name}</span>
              <span className="shrink-0 text-[#9E1B24] tabular-nums">{formatVND(dockGarment.price)}</span>
            </span>
          )}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => stepFocus(-1)}
              aria-label={`Lùi móc trước trên ${shelf.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] transition-colors hover:bg-[#111111] hover:text-white active:scale-95"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => stepFocus(1)}
              aria-label={`Tới móc sau trên ${shelf.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] transition-colors hover:bg-[#111111] hover:text-white active:scale-95"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Architectural Standing Steel Boutique Rack Frame */}
      <div className="relative mx-auto w-full max-w-[920px] px-3 pt-2">
        {/* Left & Right Vertical Steel Rack Uprights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-3 top-2 w-[5px] rounded-full bg-gradient-to-r from-[#27272A] via-[#52525B] to-[#18181B] opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-3 top-2 w-[5px] rounded-full bg-gradient-to-r from-[#27272A] via-[#52525B] to-[#18181B] opacity-85"
        />

        {/* Horizontal Brushed-Steel Crossbar with Top Corner Joints */}
        <div className="relative z-10 mx-auto w-full">
          <div className="absolute -left-1 -top-1.5 h-4 w-3 rounded-sm bg-[#18181B] shadow-xs" />
          <div className="absolute -right-1 -top-1.5 h-4 w-3 rounded-sm bg-[#18181B] shadow-xs" />
          <div className="h-[7px] w-full rounded-full bg-gradient-to-b from-[#71717A] via-[#18181B] to-[#3F3F46] shadow-[0_4px_10px_rgba(17,17,17,0.22)]" />
        </div>

        {/* Tightly Packed Shoulder-to-Shoulder 12-Hanger Cluster: True 3/4 Profile at Rest, Flips Front on Hover */}
        <div
          ref={railRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            if (!isModalOpen) {
              setHoveredIdx(null);
              setSway(0);
            }
          }}
          className={`relative mx-auto flex cursor-pointer items-start justify-center px-1 sm:px-2 ${
            isBottom
              ? '-mt-[18px] w-[72%] max-w-[600px] sm:-mt-[24px]'
              : '-mt-[18px] w-[74%] max-w-[630px] sm:-mt-[24px]'
          }`}
        >
          {items.map((garment, index) => {
            const isHovered = hoveredIdx === index;
            const pushX = reducedMotion
              ? 0
              : getRackPushX(index, hoveredIdx, items.length, isBottom);

            const vIdx = previewVariants[garment.id] ?? 0;
            const displayGarment = resolveGarmentVariant(garment, vIdx);
            const sideTilt = isHovered ? 0 : 1;
            const scale = isHovered ? 1.14 : isBottom ? 0.96 : 0.95;
            const zIndex = isHovered
              ? 60
              : hoveredIdx === null
              ? 12 + index
              : index < hoveredIdx
              ? 40 - (hoveredIdx - index)
              : 40 - (index - hoveredIdx);
            const effectiveSway = reducedMotion ? 0 : sway * (isHovered ? 0.16 : 0.6);

            return (
              <motion.div
                key={`${shelf.id}-${garment.id}`}
                onClick={() => onSelect(displayGarment, shelf.kind, items)}
                animate={{ x: pushX, y: isHovered ? -4 : 0, scale, rotateZ: effectiveSway, zIndex }}
                transition={RACK_SPRING}
                style={{ transformOrigin: '50% 4%' }}
                className="group relative flex min-w-0 flex-1 justify-center overflow-visible will-change-transform"
              >
                <div
                  className={`shrink-0 ${
                    isBottom
                      ? 'w-[114px] sm:w-[200px] md:w-[232px] lg:w-[252px]'
                      : 'w-[110px] sm:w-[196px] md:w-[228px] lg:w-[248px]'
                  }`}
                >
                  <CutoutGarment
                    styleConfig={displayGarment.cutout}
                    alt={displayGarment.name}
                    sideTilt={sideTilt}
                    overrideUrl={
                      isHovered &&
                      vIdx === 0 &&
                      dockFrames[hoverFrame]?.src &&
                      dockFrames[hoverFrame].src.startsWith('/cutouts/') &&
                      !dockFrames[hoverFrame].src.includes('/model-')
                        ? dockFrames[hoverFrame].src
                        : undefined
                    }
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Subtle Architectural Floor Plinth Shadow */}
      <div
        aria-hidden="true"
        className="mx-auto mt-1 h-3 w-[84%] max-w-[920px] rounded-full bg-[radial-gradient(closest-side,rgba(17,17,17,0.09),transparent)]"
      />

      {/* Consolidated Clean Boutique Control Bar (3 Angles + Live Info/Swatches + Size Quick-Add + Clean Typographic Actions) */}
      {dockGarment && baseDockGarment && (
        <div className="mx-auto mt-3 flex w-full max-w-[1000px] flex-col gap-3 rounded-2xl border border-[#111111]/10 bg-white/95 p-3 shadow-xs backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
          {/* Left: 3 Live Photo Thumbnails */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {dockFrames.map((ang, idx) => {
              const isPlaying = idx === hoverFrame;
              const isTransparentModel =
                ang.src.includes('/model-') ||
                (ang.src.includes('/models/') && ang.src.endsWith('.png'));
              const isFullPhotoModel =
                ang.src.includes('/models/m_') || ang.src.startsWith('http');
              return (
                <button
                  key={`${dockGarment.id}-ang-${idx}`}
                  type="button"
                  onMouseEnter={() => setHoverFrame(idx)}
                  onClick={() => onSelect(dockGarment, shelf.kind, items)}
                  className={`group/thumb flex shrink-0 items-center gap-2 rounded-xl border bg-white px-2 py-1 text-left transition-all active:scale-95 ${
                    isPlaying
                      ? 'border-[#111111] ring-1 ring-[#111111]'
                      : 'border-[#111111]/10 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F4]">
                    <img
                      src={ang.src}
                      alt={`${dockGarment.name} — ${ang.label}`}
                      className={`h-full w-full ${
                        isTransparentModel
                          ? 'object-contain object-top p-0.5'
                          : isFullPhotoModel
                          ? 'object-cover object-top'
                          : ang.src.startsWith('/cutouts/')
                          ? 'object-contain p-0.5'
                          : 'object-cover object-top'
                      }`}
                    />
                  </div>
                  <div className="hidden pr-1 sm:block">
                    <span className="block text-[9.5px] font-medium text-[#6B7280]">
                      0{idx + 1}/0{dockFrames.length}
                    </span>
                    <span className="block max-w-[96px] truncate text-[10.5px] font-semibold text-[#111111]">
                      {ang.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center & Right: Active Info, Live Color Dots, Direct Size Pills, Phối thử & Chi tiết */}
          <div className="flex flex-1 flex-wrap items-center justify-between gap-2.5 lg:justify-end">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-bold text-white">
                {shelf.badgePrefix}
                {activeIdx + 1}
              </span>
              {(dockGarment.gender === 'unisex' || shelf.gender === 'unisex') && (
                <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-bold text-[#111111]">
                  <BText vi="Nam & Nữ" en="Unisex" />
                </span>
              )}
              <span className="max-w-[180px] truncate text-xs font-semibold text-[#111111]">
                {dockGarment.name}
              </span>
              {baseDockGarment.colorVariants && baseDockGarment.colorVariants.length > 1 && (
                <div className="flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2 py-1">
                  {baseDockGarment.colorVariants.map((cv, cIdx) => {
                    const isColorActive = dockVariantIdx === cIdx;
                    return (
                      <button
                        key={cv.name}
                        type="button"
                        title={`Đổi màu: ${cv.name}`}
                        aria-label={`Đổi màu ${cv.name}`}
                        onClick={() =>
                          setPreviewVariants((prev) => ({
                            ...prev,
                            [baseDockGarment.id]: cIdx,
                          }))
                        }
                        className={`h-3.5 w-3.5 rounded-full border transition-transform hover:scale-110 ${
                          isColorActive
                            ? 'scale-110 border-[#111111] ring-2 ring-[#111111]/25'
                            : 'border-[#111111]/20'
                        }`}
                        style={{ backgroundColor: cv.hex }}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="hidden text-[10.5px] text-[#6B7280] xl:inline">
                <BText vi="Chọn nhanh size:" en="Quick size:" />
              </span>
              {dockGarment.sizes.slice(0, 4).map((sz) => {
                const isJustQuickAdded = quickAddedTag === `${dockGarment.id}-${sz}`;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleQuickAdd(dockGarment, sz)}
                    className={`min-h-[30px] rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold transition-all active:scale-95 ${
                      isJustQuickAdded
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white'
                    }`}
                  >
                    {isJustQuickAdded ? `✓ ${sz}` : sz === 'ONE SIZE' ? 'OS' : sz}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  onPickForOutfit(baseDockGarment, shelf.kind, true, dockVariantIdx)
                }
                className="rounded-full border border-[#111111]/18 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#F4F4F5] active:scale-95"
              >
                <BText vi="Phối thử" en="Try Look" />
              </button>
              <button
                type="button"
                onClick={() => onSelect(dockGarment, shelf.kind, items)}
                className="rounded-full bg-[#111111] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-all hover:bg-[#27272A] active:scale-95"
              >
                <BText vi="Chi tiết" en="Details" /> · {formatVND(dockGarment.price)}
              </button>
              <WishlistHeartButton
                itemId={getBaseGarmentId(dockGarment.id)}
                itemName={dockGarment.name}
                preferredSize={dockGarment.sizes.includes('L') ? 'L' : dockGarment.sizes[0]}
                size="sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Compact Index Selector Row (1..12) */}
      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
        {items.map((g, i) => {
          const active = activeIdx === i || pickedId === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onMouseEnter={() => {
                setFocusedIdx(i);
                setHoveredIdx(i);
              }}
              onMouseLeave={() => {
                if (!isModalOpen) setHoveredIdx(null);
              }}
              onClick={() => {
                setFocusedIdx(i);
                const vIdx = previewVariants[g.id] ?? 0;
                onSelect(resolveGarmentVariant(g, vIdx), shelf.kind, items);
              }}
              aria-label={`Xem ${g.name}`}
              className={`h-7 min-w-[34px] rounded-full px-2.5 text-[10.5px] font-semibold tabular-nums transition-all active:scale-95 ${
                active
                  ? 'bg-[#111111] text-white shadow-2xs'
                  : 'border border-[#111111]/12 bg-white text-[#6B7280] hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              {`${shelf.badgePrefix}${i + 1}`}
            </button>
          );
        })}
      </div>
    </div>
  );
});

export function RackPage({ onQuickView, embedded = false }: RackPageProps) {
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();
  const reducedMotion = usePrefersReducedMotion();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const detailModalRef = useRef<HTMLDivElement>(null);
  const mirrorModalRef = useRef<HTMLDivElement>(null);

  const validShelfIds = useMemo(() => new Set(SHOP_SHELVES.map((s) => s.id)), []);
  const rawKeParam = !embedded ? searchParams.get('ke') : null;
  const rawCatParam = !embedded ? searchParams.get('danh-muc') : null;
  const rawGenderParam = !embedded ? searchParams.get('gioi-tinh') : null;
  const rawSearchParam = !embedded ? searchParams.get('tim') ?? '' : '';

  const mappedCatShelf: ShelfFilter | null = useMemo(() => {
    if (!rawCatParam) return null;
    if (['Áo sơ mi', 'Áo thun & Nỉ', 'Áo khoác'].includes(rawCatParam)) return 'top-all';
    if (rawCatParam === 'Quần dài & Short') return 'bottom-all';
    if (rawCatParam === 'Váy & Phụ kiện') return 'dress-skirt-all';
    return null;
  }, [rawCatParam]);

  const normalizedKeParam = rawKeParam === 'hoodie-khoac' ? 'hoodie' : rawKeParam;

  const isValidShelfFilter = useCallback(
    (val: string | null): val is ShelfFilter =>
      val === 'top-all' ||
      val === 'dress-skirt-all' ||
      val === 'bottom-all' ||
      (val !== null && validShelfIds.has(val as RackGroup)),
    [validShelfIds]
  );

  const isValidGenderFilter = (val: string | null): val is GenderFilter =>
    val === 'nam' || val === 'nu' || val === 'unisex';

  const [genderFilter, setGenderFilter] = useState<GenderFilter>(() => {
    if (!embedded && isValidGenderFilter(rawGenderParam)) return rawGenderParam;
    if (!embedded && rawCatParam === 'Váy & Phụ kiện') return 'nu';
    return 'all';
  });

  const [activeShelfFilter, setActiveShelfFilter] = useState<ShelfFilter>(() => {
    if (embedded) return SHOP_SHELVES[0]?.id ?? 'so-mi';
    if (isValidShelfFilter(normalizedKeParam)) return normalizedKeParam;
    if (mappedCatShelf) return mappedCatShelf;
    if (pathname === '/ao') return 'top-all';
    if (pathname === '/quan') return 'bottom-all';
    return 'all';
  });

  const [gridSearch, setGridSearch] = useState(rawSearchParam);
  const [gridColor, setGridColor] = useState('all');
  const [gridSort, setGridSort] = useState<GridSort>('default');

  useEffect(() => {
    if (embedded) return;
    setGridSearch(rawSearchParam);
  }, [embedded, rawSearchParam]);

  useEffect(() => {
    if (embedded) return;
    const nextGender: GenderFilter = isValidGenderFilter(rawGenderParam)
      ? rawGenderParam
      : rawCatParam === 'Váy & Phụ kiện'
      ? 'nu'
      : 'all';
    setGenderFilter((prev) => (prev === nextGender ? prev : nextGender));

    if (isValidShelfFilter(normalizedKeParam)) {
      setActiveShelfFilter((prev) => (prev === normalizedKeParam ? prev : normalizedKeParam));
    } else if (mappedCatShelf) {
      setActiveShelfFilter((prev) => (prev === mappedCatShelf ? prev : mappedCatShelf));
    } else if (!rawKeParam) {
      const routeDefault: ShelfFilter =
        pathname === '/ao' ? 'top-all' : pathname === '/quan' ? 'bottom-all' : 'all';
      setActiveShelfFilter((prev) => (prev === routeDefault ? prev : routeDefault));
    }
  }, [embedded, normalizedKeParam, rawKeParam, rawCatParam, mappedCatShelf, rawGenderParam, pathname, isValidShelfFilter]);

  const updateUrlFilters = (nextGender: GenderFilter, nextShelf: ShelfFilter) => {
    if (embedded) return;
    const next = new URLSearchParams(searchParams);
    next.delete('danh-muc');
    if (nextGender === 'all') next.delete('gioi-tinh');
    else next.set('gioi-tinh', nextGender);
    if (nextShelf === 'all') next.delete('ke');
    else next.set('ke', nextShelf);
    setSearchParams(next, { replace: true });
  };

  const selectShelf = (shelfId: ShelfFilter) => {
    React.startTransition(() => {
      setActiveShelfFilter(shelfId);
      updateUrlFilters(genderFilter, shelfId);
    });
  };

  const selectGender = (nextGender: GenderFilter) => {
    let nextShelf = activeShelfFilter;
    if (
      nextShelf !== 'all' &&
      nextShelf !== 'top-all' &&
      nextShelf !== 'dress-skirt-all' &&
      nextShelf !== 'bottom-all'
    ) {
      const shelfCfg = SHOP_SHELVES.find((s) => s.id === nextShelf);
      const compatible =
        nextGender === 'all' ||
        shelfCfg?.gender === nextGender ||
        (nextGender !== 'unisex' && shelfCfg?.gender === 'unisex');
      if (!compatible) {
        nextShelf = shelfCfg?.kind === 'bottom' ? 'bottom-all' : 'top-all';
      }
    } else if (nextGender === 'nam' && nextShelf === 'dress-skirt-all') {
      nextShelf = 'bottom-all';
    }
    React.startTransition(() => {
      setGenderFilter(nextGender);
      setActiveShelfFilter(nextShelf);
      updateUrlFilters(nextGender, nextShelf);
    });
  };

  const shelfBuckets = useMemo(
    () =>
      SHOP_SHELVES.map((shelf) => ({
        shelf,
        items: GARMENTS.filter((g) => g.rackGroup === shelf.id),
      })).filter((b) => b.items.length > 0),
    []
  );

  const genderFilteredBuckets = useMemo(() => {
    if (genderFilter === 'all') return shelfBuckets;
    if (genderFilter === 'unisex') return shelfBuckets.filter((b) => b.shelf.gender === 'unisex');
    return shelfBuckets.filter(
      (b) => b.shelf.gender === genderFilter || b.shelf.gender === 'unisex'
    );
  }, [shelfBuckets, genderFilter]);

  const visibleBuckets = useMemo(() => {
    if (activeShelfFilter === 'all') return genderFilteredBuckets;
    if (activeShelfFilter === 'top-all') return genderFilteredBuckets.filter((b) => b.shelf.kind === 'top');
    if (activeShelfFilter === 'dress-skirt-all') {
      return genderFilteredBuckets.filter((b) => DRESS_SKIRT_GROUPS.includes(b.shelf.id));
    }
    if (activeShelfFilter === 'bottom-all') {
      return genderFilteredBuckets.filter((b) => b.shelf.kind === 'bottom');
    }
    return genderFilteredBuckets.filter((b) => b.shelf.id === activeShelfFilter);
  }, [genderFilteredBuckets, activeShelfFilter]);

  const topShelfBuckets = useMemo(
    () => genderFilteredBuckets.filter((b) => b.shelf.kind === 'top'),
    [genderFilteredBuckets]
  );

  const dressSkirtBuckets = useMemo(
    () => genderFilteredBuckets.filter((b) => DRESS_SKIRT_GROUPS.includes(b.shelf.id)),
    [genderFilteredBuckets]
  );

  const pantShelfBuckets = useMemo(
    () => genderFilteredBuckets.filter((b) => PANTS_GROUPS.includes(b.shelf.id)),
    [genderFilteredBuckets]
  );

  const activeDepartment: 'all' | 'top' | 'dress-skirt' | 'pants' = useMemo(() => {
    if (activeShelfFilter === 'all') return 'all';
    if (activeShelfFilter === 'top-all') return 'top';
    if (activeShelfFilter === 'dress-skirt-all') return 'dress-skirt';
    if (activeShelfFilter === 'bottom-all') return 'pants';
    if (DRESS_SKIRT_GROUPS.includes(activeShelfFilter)) return 'dress-skirt';
    if (PANTS_GROUPS.includes(activeShelfFilter)) return 'pants';
    return 'top';
  }, [activeShelfFilter]);

  const allRackItems = useMemo(
    () => genderFilteredBuckets.flatMap((b) => b.items),
    [genderFilteredBuckets]
  );

  const visibleRackItems = useMemo(
    () => visibleBuckets.flatMap((b) => b.items),
    [visibleBuckets]
  );

  const filteredGridItems = useMemo(() => {
    const q = gridSearch.trim().toLowerCase();
    const colorRule = GRID_COLOR_FILTERS.find((c) => c.id === gridColor);
    let list = visibleRackItems.filter((item) => {
      if (gridColor !== 'all' && colorRule) {
        const hayColor = [item.colorway, ...(item.colorVariants?.map((v) => v.name) ?? [])]
          .join(' ')
          .toLowerCase();
        if (!colorRule.match(hayColor)) return false;
      }
      if (q) {
        const hay = `${item.name} ${item.subtitle} ${item.colorway} ${item.category} ${item.code}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (gridSort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (gridSort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [visibleRackItems, gridSearch, gridColor, gridSort]);

  const dynamicHeroTitle = useMemo(() => {
    const isEn = lang === 'en';
    const genderSuffix =
      genderFilter === 'nu'
        ? isEn
          ? " · Women & Unisex"
          : ' Nữ & Unisex'
        : genderFilter === 'nam'
        ? isEn
          ? ' · Men & Unisex'
          : ' Nam & Unisex'
        : genderFilter === 'unisex'
        ? isEn
          ? ' · Unisex (Men & Women)'
          : ' Unisex (Nam & Nữ)'
        : '';
    if (activeShelfFilter === 'top-all') {
      return isEn
        ? `Tops Racks${genderSuffix || ' · Men, Women & Unisex'}`
        : `Kệ Áo${genderSuffix || ' Nam, Nữ & Unisex'}`;
    }
    if (activeShelfFilter === 'dress-skirt-all') {
      return isEn ? "Women's Dresses & Midi Skirts" : 'Đầm & Chân Váy Nữ';
    }
    if (activeShelfFilter === 'bottom-all') {
      return isEn ? `Bottoms & Skirts Racks${genderSuffix}` : `Kệ Quần & Chân Váy${genderSuffix}`;
    }
    if (activeShelfFilter !== 'all') {
      if (isEn) {
        return SUB_SHELF_LABELS_EN[activeShelfFilter] ?? 'Boutique Display Racks';
      }
      const shelf = SHOP_SHELVES.find((s) => s.id === activeShelfFilter);
      return shelf ? (shelf.title.split('·')[1]?.trim() ?? shelf.title) : 'Giá Treo Cửa Hàng';
    }
    if (genderFilter === 'nu') return isEn ? "Women's & Unisex Collection" : 'Không Gian Đồ Nữ & Unisex';
    if (genderFilter === 'nam') return isEn ? "Men's & Unisex Collection" : 'Không Gian Đồ Nam & Unisex';
    if (genderFilter === 'unisex') return isEn ? 'Unisex Wardrobe · For Men & Women' : 'Đồ Unisex · Nam & Nữ Đều Mặc Được';
    return isEn ? 'Boutique Hanging Racks' : 'Giá Treo Cửa Hàng';
  }, [genderFilter, activeShelfFilter, lang]);

  const activeGridHeading = useMemo(() => {
    const isEn = lang === 'en';
    const n = filteredGridItems.length;
    if (activeShelfFilter === 'all' && genderFilter === 'all') {
      return isEn ? `All Hanging Rack Items (${n})` : `Toàn bộ sản phẩm trên kệ (${n})`;
    }
    if (activeShelfFilter === 'top-all') {
      return isEn ? `Tops Currently Displayed (${n})` : `Danh sách Áo đang treo (${n})`;
    }
    if (activeShelfFilter === 'dress-skirt-all') {
      return isEn ? `Women's Dresses & Midi Skirts (${n})` : `Đầm & Chân Váy Nữ (${n})`;
    }
    if (activeShelfFilter === 'bottom-all') {
      return isEn ? `Bottoms & Skirts (${n})` : `Danh sách Quần & Đầm Váy (${n})`;
    }
    const shelf = SHOP_SHELVES.find((s) => s.id === activeShelfFilter);
    if (shelf) {
      const cleanName = isEn
        ? SUB_SHELF_LABELS_EN[shelf.id] ?? shelf.title
        : shelf.title.split('·')[1]?.trim() ?? shelf.title;
      return isEn ? `Products · ${cleanName} (${n})` : `Sản phẩm · ${cleanName} (${n})`;
    }
    if (genderFilter === 'nu') {
      return isEn ? `Women & Unisex Collection (${n})` : `Sản phẩm Đồ Nữ & Unisex (${n})`;
    }
    if (genderFilter === 'nam') {
      return isEn ? `Men & Unisex Collection (${n})` : `Sản phẩm Đồ Nam & Unisex (${n})`;
    }
    return isEn ? `Unisex Collection (${n})` : `Sản phẩm Unisex Nam & Nữ (${n})`;
  }, [activeShelfFilter, genderFilter, filteredGridItems.length, lang]);

  const allRackTops = useMemo(
    () => genderFilteredBuckets.filter((b) => b.shelf.kind === 'top').flatMap((b) => b.items),
    [genderFilteredBuckets]
  );
  const allRackDressSkirts = useMemo(
    () => dressSkirtBuckets.flatMap((b) => b.items),
    [dressSkirtBuckets]
  );
  const allRackPants = useMemo(
    () => pantShelfBuckets.flatMap((b) => b.items),
    [pantShelfBuckets]
  );
  const allRackBottoms = useMemo(
    () => genderFilteredBuckets.filter((b) => b.shelf.kind === 'bottom').flatMap((b) => b.items),
    [genderFilteredBuckets]
  );

  // Selected outfit trio "holding in hand" from ANY top shelf + ANY pant/skirt/dress shelf + sneaker
  const [pickedTopId, setPickedTopId] = useState<string>(
    () => (genderFilter === 'nu' ? 'w-shirt-01' : allRackTops[0]?.id ?? 'shirt-oxford-white')
  );
  const [pickedBottomId, setPickedBottomId] = useState<string>(
    () => (genderFilter === 'nu' ? 'w-skirt-01' : allRackBottoms[0]?.id ?? 'chino-brown-wide')
  );

  useEffect(() => {
    if (allRackTops.length > 0 && !allRackTops.some((g) => g.id === pickedTopId)) {
      const preferredTop = genderFilter === 'nu' ? allRackTops.find((g) => g.gender === 'nu') ?? allRackTops[0] : allRackTops[0];
      setPickedTopId(preferredTop.id);
    }
    if (allRackBottoms.length > 0 && !allRackBottoms.some((g) => g.id === pickedBottomId)) {
      const preferredBottom = genderFilter === 'nu' ? allRackBottoms.find((g) => g.gender === 'nu') ?? allRackBottoms[0] : allRackBottoms[0];
      setPickedBottomId(preferredBottom.id);
    }
  }, [genderFilter, allRackTops, allRackBottoms, pickedTopId, pickedBottomId]);
  const [pickedTopVarIdx, setPickedTopVarIdx] = useState(0);
  const [pickedBottomVarIdx, setPickedBottomVarIdx] = useState(0);
  const [pickedShoeIdx, setPickedShoeIdx] = useState(0);
  const [pairTopSize, setPairTopSize] = useState('L');
  const [pairBottomSize, setPairBottomSize] = useState('30');
  const [pairShoeSize, setPairShoeSize] = useState('42');
  const [pairAdded, setPairAdded] = useState(false);
  const [mirrorOpen, setMirrorOpen] = useState(false);
  const [showFloatingDock, setShowFloatingDock] = useState(false);
  useModalScrollLock(mirrorOpen, mirrorModalRef);

  useEffect(() => {
    if (embedded) return;
    const onScroll = () => setShowFloatingDock(window.scrollY > 220);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [embedded]);

  // Foreground modal when clicking any hanging item across the shelves
  const [selectedState, setSelectedState] = useState<{
    garment: Garment;
    rackType: 'top' | 'bottom';
    shelfItems: Garment[];
  } | null>(null);
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [justAdded, setJustAdded] = useState(false);
  const [showMaterialNote, setShowMaterialNote] = useState(false);

  const modalImgRef = useRef<HTMLDivElement>(null);
  const pairTopImgRef = useRef<HTMLImageElement>(null);
  const pairBottomImgRef = useRef<HTMLImageElement>(null);
  const pairShoeImgRef = useRef<HTMLImageElement>(null);
  useModalScrollLock(Boolean(selectedState), detailModalRef);

  const activeSelectedGarment = useMemo(
    () => (selectedState ? localizeGarment(resolveGarmentVariant(selectedState.garment, variantIdx), lang) : null),
    [selectedState, variantIdx, lang]
  );

  const handleOpenGarment = useCallback(
    (garment: Garment, rackType: 'top' | 'bottom', shelfItems: Garment[]) => {
      const baseId = getBaseGarmentId(garment.id);
      if (rackType === 'top') setPickedTopId(baseId);
      if (rackType === 'bottom') setPickedBottomId(baseId);

      setSelectedState({ garment, rackType, shelfItems });
      setVariantIdx(0);
      setSelectedSize(
        garment.sizes.includes('L')
          ? 'L'
          : garment.sizes.includes('30')
          ? '30'
          : garment.sizes[0]
      );
      setShowMaterialNote(false);
      setJustAdded(false);
    },
    []
  );

  const handleQuickAddSize = useCallback(
    (garment: Garment, size: string) => {
      addToCart(garment, size, false);
    },
    [addToCart]
  );

  const handleAddSelected = () => {
    if (!activeSelectedGarment) return;
    addToCart(activeSelectedGarment, selectedSize, false, modalImgRef.current);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  const handlePickForOutfit = useCallback(
    (garment: Garment, shelfKind: 'top' | 'bottom', openMirror = false, vIdx = 0) => {
      const baseId = getBaseGarmentId(garment.id);
      if (shelfKind === 'top') {
        setPickedTopId(baseId);
        setPickedTopVarIdx(vIdx);
      }
      if (shelfKind === 'bottom') {
        setPickedBottomId(baseId);
        setPickedBottomVarIdx(vIdx);
      }
      if (openMirror) setMirrorOpen(true);
    },
    []
  );

  const basePickedTop = allRackTops.find((g) => g.id === pickedTopId) ?? allRackTops[0];
  const basePickedBottom = allRackBottoms.find((g) => g.id === pickedBottomId) ?? allRackBottoms[0];
  const pickedTop = useMemo(
    () => (basePickedTop ? resolveGarmentVariant(basePickedTop, pickedTopVarIdx) : undefined),
    [basePickedTop, pickedTopVarIdx]
  );
  const pickedBottom = useMemo(
    () => (basePickedBottom ? resolveGarmentVariant(basePickedBottom, pickedBottomVarIdx) : undefined),
    [basePickedBottom, pickedBottomVarIdx]
  );
  const pickedShoe = SNEAKERS[pickedShoeIdx % SNEAKERS.length];

  const cycleMirrorTop = (delta: number) => {
    if (allRackTops.length === 0) return;
    const cur = Math.max(0, allRackTops.findIndex((g) => g.id === pickedTopId));
    const next = (cur + delta + allRackTops.length) % allRackTops.length;
    setPickedTopId(allRackTops[next].id);
    setPickedTopVarIdx(0);
  };

  const cycleMirrorBottom = (delta: number) => {
    if (allRackBottoms.length === 0) return;
    const cur = Math.max(0, allRackBottoms.findIndex((g) => g.id === pickedBottomId));
    const next = (cur + delta + allRackBottoms.length) % allRackBottoms.length;
    setPickedBottomId(allRackBottoms[next].id);
    setPickedBottomVarIdx(0);
  };

  const handleShufflePair = () => {
    if (allRackTops.length > 1) {
      const candidates = allRackTops.filter((g) => g.id !== pickedTopId);
      const nextTop = candidates[Math.floor(Math.random() * candidates.length)];
      setPickedTopId(nextTop.id);
      setPickedTopVarIdx(0);
    }
    if (allRackBottoms.length > 1) {
      const candidates = allRackBottoms.filter((g) => g.id !== pickedBottomId);
      const nextBottom = candidates[Math.floor(Math.random() * candidates.length)];
      setPickedBottomId(nextBottom.id);
      setPickedBottomVarIdx(0);
    }
    setPickedShoeIdx((i) => (i + 1) % SNEAKERS.length);
  };

  const handleAddPickedPair = () => {
    if (!pickedTop || !pickedBottom) return;
    addToCart(
      pickedTop,
      pickedTop.sizes.includes(pairTopSize) ? pairTopSize : pickedTop.sizes[0],
      false,
      pairTopImgRef.current,
      0
    );
    addToCart(
      pickedBottom,
      pickedBottom.sizes.includes(pairBottomSize) ? pairBottomSize : pickedBottom.sizes[0],
      false,
      pairBottomImgRef.current,
      520
    );
    if (pickedShoe) {
      addToCart(
        {
          ...pickedTop,
          id: pickedShoe.id,
          code: pickedShoe.code,
          name: pickedShoe.name,
          price: pickedShoe.price,
          colorway: pickedShoe.colorway,
          angles: [{ label: 'Chính diện', src: pickedShoe.cutoutUrl }],
        },
        pairShoeSize,
        false,
        pairShoeImgRef.current,
        1040
      );
    }
    setPairAdded(true);
    window.setTimeout(() => setPairAdded(false), 1600);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mirrorOpen) setMirrorOpen(false);
        if (selectedState) setSelectedState(null);
        return;
      }
      if (!selectedState) return;
      const list = selectedState.shelfItems;
      const curIdx = list.findIndex((g) => g.id === getBaseGarmentId(selectedState.garment.id));
      if (curIdx === -1) return;
      if (e.key === 'ArrowRight') {
        const nextIdx = (curIdx + 1) % list.length;
        handleOpenGarment(list[nextIdx], selectedState.rackType, list);
      }
      if (e.key === 'ArrowLeft') {
        const prevIdx = (curIdx - 1 + list.length) % list.length;
        handleOpenGarment(list[prevIdx], selectedState.rackType, list);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedState, mirrorOpen, handleOpenGarment]);

  return (
    <section
      className={`relative overflow-hidden bg-white text-[#111111] ${
        embedded ? 'py-10 md:py-12' : 'min-h-[92vh] pb-28 pt-[76px] md:pt-[94px]'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 md:px-8">
        {/* Clean Editorial Header */}
        <div className="flex flex-col items-center text-center">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#6B7280]">
            {embedded
              ? t('Trưng bày tại cửa hàng', 'In-Store Studio Display')
              : t('Kệ trưng bày Nam · Nữ · Unisex', 'Men · Women · Unisex Clothing Racks')}
          </p>
          {embedded ? (
            <h2 className="mt-1 font-display text-2xl font-bold text-[#111111] sm:text-3xl">
              {dynamicHeroTitle}
            </h2>
          ) : (
            <h1 className="mt-1 font-display text-3xl font-bold text-[#111111] sm:text-4xl">
              {dynamicHeroTitle}
            </h1>
          )}
          <p className="mt-2 max-w-2xl text-xs text-[#6B7280] sm:text-sm">
            {t(
              'Lướt dọc thanh treo để xem từng thiết kế, bấm chấm màu để đổi màu trực tiếp trên móc hoặc chọn phối thử cả bộ. Các kệ gắn nhãn ',
              'Glide across the rail to inspect every piece, click color dots directly on the rack or build a 3-piece outfit. Racks labeled '
            )}
            <strong className="font-semibold text-[#111111]">
              {t('Nam & Nữ', 'Unisex')}
            </strong>
            {t(' có phom Unisex mặc chung cho cả hai giới.', ' are designed for both Men & Women.')}
          </p>

          {/* Gender Switcher Bar + 2-Tier Grouped Department & Sub-Category Filter */}
          <div className="mt-5 flex w-full max-w-5xl flex-col items-center gap-3">
            {!embedded && (
              <div
                role="tablist"
                aria-label={t('Chọn đối tượng Nam Nữ Unisex', 'Select Men Women Unisex')}
                className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#111111]/12 bg-white px-2.5 py-2 shadow-2xs sm:rounded-full sm:px-2 sm:py-1"
              >
                {[
                  { id: 'all' as const, label: t('Tất cả', 'All') },
                  { id: 'nam' as const, label: t('Đồ Nam (kèm Unisex)', 'Men (incl. Unisex)') },
                  { id: 'nu' as const, label: t('Đồ Nữ (kèm Unisex)', 'Women (incl. Unisex)') },
                  { id: 'unisex' as const, label: t('Chỉ đồ Nam & Nữ (Unisex)', 'Unisex Only') },
                ].map((gTab) => {
                  const selected = genderFilter === gTab.id;
                  return (
                    <button
                      key={gTab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => selectGender(gTab.id)}
                      className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-semibold transition-all active:scale-95 ${
                        selected
                          ? gTab.id === 'nu'
                            ? 'bg-[#9E1B24] text-white shadow-2xs'
                            : 'bg-[#111111] text-white shadow-2xs'
                          : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111111]'
                      }`}
                    >
                      {gTab.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Row 1: Primary Department Segmented Control */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <div
                role="tablist"
                aria-label={t('Chọn khu vực chính', 'Select primary department')}
                className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-[#111111]/12 bg-[#F4F4F5] p-1.5 sm:rounded-full sm:p-1"
              >
                {!embedded && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDepartment === 'all'}
                    onClick={() => selectShelf('all')}
                    className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                      activeDepartment === 'all'
                        ? 'bg-[#111111] text-white shadow-2xs'
                        : 'text-[#52525B] hover:text-[#111111]'
                    }`}
                  >
                    {t('Tất cả', 'All')} ({allRackItems.length})
                  </button>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDepartment === 'top'}
                  onClick={() => selectShelf(embedded ? 'so-mi' : 'top-all')}
                  className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                    activeDepartment === 'top'
                      ? 'bg-[#111111] text-white shadow-2xs'
                      : 'text-[#52525B] hover:text-[#111111]'
                  }`}
                >
                  {t('Áo', 'Tops')} ({allRackTops.length})
                </button>
                {allRackDressSkirts.length > 0 && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDepartment === 'dress-skirt'}
                    onClick={() => selectShelf(embedded ? 'nu-dam' : 'dress-skirt-all')}
                    className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                      activeDepartment === 'dress-skirt'
                        ? 'bg-[#9E1B24] text-white shadow-2xs'
                        : 'text-[#52525B] hover:text-[#111111]'
                    }`}
                  >
                    {t('Đầm & Chân váy', 'Dresses & Skirts')} ({allRackDressSkirts.length})
                  </button>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDepartment === 'pants'}
                  onClick={() => selectShelf(embedded ? 'quan-dai' : 'bottom-all')}
                  className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                    activeDepartment === 'pants'
                      ? 'bg-[#111111] text-white shadow-2xs'
                      : 'text-[#52525B] hover:text-[#111111]'
                  }`}
                >
                  {t('Quần', 'Bottoms')} ({allRackPants.length})
                </button>
              </div>

              {embedded && (
                <Link
                  to="/gia-treo"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#F4F4F5] px-4 py-1.5 text-xs font-semibold text-[#111111] transition-all hover:bg-[#111111] hover:text-white active:scale-95"
                >
                  <span>
                    {t(`Xem đủ ${shelfBuckets.length} kệ`, `View all ${shelfBuckets.length} racks`)} ({allRackItems.length}) →
                  </span>
                </Link>
              )}
            </div>

            {/* Row 2: Grouped Sub-Category Capsules */}
            <div
              role="tablist"
              aria-label={t('Chọn phân loại chi tiết', 'Select detailed category')}
              className="flex flex-wrap items-center justify-center gap-2.5"
            >
              {[
                {
                  kind: 'top' as const,
                  label: t('Áo', 'Tops'),
                  allFilter: 'top-all' as const,
                  allLabel: `${t('Tất cả áo', 'All tops')} (${allRackTops.length})`,
                  buckets: topShelfBuckets,
                },
                ...(dressSkirtBuckets.length > 0
                  ? [
                      {
                        kind: 'dress-skirt' as const,
                        label: t('Đầm & Váy', 'Dresses & Skirts'),
                        allFilter: 'dress-skirt-all' as const,
                        allLabel: `${t('Tất cả đầm & váy', 'All dresses & skirts')} (${allRackDressSkirts.length})`,
                        buckets: dressSkirtBuckets,
                      },
                    ]
                  : []),
                {
                  kind: 'pants' as const,
                  label: t('Quần', 'Bottoms'),
                  allFilter: 'bottom-all' as const,
                  allLabel: `${t('Tất cả quần', 'All bottoms')} (${allRackPants.length})`,
                  buckets: pantShelfBuckets,
                },
              ]
                .filter((grp) => (activeDepartment === 'all' || activeDepartment === grp.kind) && grp.buckets.length > 0)
                .map((grp) => (
                  <div
                    key={grp.kind}
                    className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] px-3 py-1.5"
                  >
                    {activeDepartment === 'all' ? (
                      <button
                        type="button"
                        onClick={() => selectShelf(embedded ? grp.buckets[0]?.shelf.id ?? grp.allFilter : grp.allFilter)}
                        className="px-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#52525B] transition-colors hover:text-[#111111]"
                      >
                        {grp.label}:
                      </button>
                    ) : (
                      <span className="px-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                        {grp.label}:
                      </span>
                    )}
                    {activeDepartment !== 'all' && !embedded && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeShelfFilter === grp.allFilter}
                        onClick={() => selectShelf(grp.allFilter)}
                        className={`min-h-[32px] rounded-full border px-3 py-1 text-xs font-medium transition-all active:scale-95 ${
                          activeShelfFilter === grp.allFilter
                            ? 'border-[#111111] bg-[#111111] font-semibold text-white'
                            : 'border-[#111111]/12 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
                        }`}
                      >
                        {grp.allLabel}
                      </button>
                    )}
                    {grp.buckets.map(({ shelf, items }) => {
                      const subLabel =
                        lang === 'en'
                          ? SUB_SHELF_LABELS_EN[shelf.id] ?? shelf.title
                          : SUB_SHELF_LABELS[shelf.id] ?? (shelf.title.split('·')[1]?.trim() ?? shelf.title);
                      const isSelected = activeShelfFilter === shelf.id;
                      return (
                        <button
                          key={shelf.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => selectShelf(shelf.id)}
                          className={`min-h-[32px] rounded-full border px-3 py-1 text-xs font-medium transition-all active:scale-95 ${
                            isSelected
                              ? 'border-[#111111] bg-[#111111] font-semibold text-white'
                              : 'border-[#111111]/12 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
                          }`}
                        >
                          {subLabel} ({items.length})
                        </button>
                      );
                    })}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* MULTI-SHELF REAL SHOP DISPLAY */}
        <div className="relative mt-8">
          <motion.div
            animate={{
              opacity: selectedState || mirrorOpen ? 0.25 : 1,
            }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`divide-y divide-[#111111]/8 space-y-8 ${
              selectedState || mirrorOpen ? 'pointer-events-none' : ''
            }`}
          >
            {visibleBuckets.map(({ shelf, items }) => (
              <ShopRackRail
                key={shelf.id}
                shelf={shelf}
                items={items}
                isModalOpen={Boolean(selectedState) || mirrorOpen}
                pickedId={shelf.kind === 'top' ? pickedTopId : pickedBottomId}
                reducedMotion={reducedMotion}
                preferWomensView={genderFilter === 'nu'}
                onSelect={handleOpenGarment}
                onPickForOutfit={handlePickForOutfit}
                onQuickAddSize={handleQuickAddSize}
              />
            ))}
          </motion.div>

          {/* ===================== INTERACTIVE "IN-HAND" 3-PIECE OUTFIT MIRROR STUDIO ===================== */}
          {pickedTop && pickedBottom && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mx-auto mt-10 flex max-w-5xl flex-col justify-between gap-5 rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-5 shadow-sm lg:flex-row lg:items-center lg:p-6"
            >
              <div className="flex flex-wrap items-center gap-4">
                {/* Visual 3-piece stack: Áo + Quần + Giày Sneaker (click opens full vertical mirror or swaps) */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMirrorOpen(true)}
                    title={`Mở gương thử đồ (${pickedTop.name})`}
                    className="group relative h-16 w-14 overflow-hidden rounded-2xl border border-[#111111]/10 bg-white p-1 transition-transform hover:scale-105"
                  >
                    <img
                      ref={pairTopImgRef}
                      src={pickedTop.cutout.cutoutUrl}
                      alt={pickedTop.name}
                      className="h-full w-full object-contain"
                    />
                  </button>
                  <span className="text-xs font-bold text-[#9CA3AF]">+</span>
                  <button
                    type="button"
                    onClick={() => setMirrorOpen(true)}
                    title={`Mở gương thử đồ (${pickedBottom.name})`}
                    className="group relative h-16 w-14 overflow-hidden rounded-2xl border border-[#111111]/10 bg-white p-1 transition-transform hover:scale-105"
                  >
                    <img
                      ref={pairBottomImgRef}
                      src={pickedBottom.cutout.cutoutUrl}
                      alt={pickedBottom.name}
                      className="h-full w-full object-contain"
                    />
                  </button>
                  <span className="text-xs font-bold text-[#9CA3AF]">+</span>
                  <button
                    type="button"
                    onClick={() => setPickedShoeIdx((i) => (i + 1) % SNEAKERS.length)}
                    title={`Bấm để đổi đôi sneaker khác (${pickedShoe.name})`}
                    className="group relative h-16 w-14 overflow-hidden rounded-2xl border border-[#111111]/10 bg-white p-1 transition-transform hover:scale-105"
                  >
                    <img
                      ref={pairShoeImgRef}
                      src={pickedShoe.cutoutUrl}
                      alt={pickedShoe.name}
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </button>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#111111]/8 px-2.5 py-0.5 text-[10px] font-semibold text-[#111111]">
                      Phối thử 3 món
                    </span>
                    <button
                      type="button"
                      onClick={() => setMirrorOpen(true)}
                      className="rounded-full border border-[#111111]/18 bg-white px-3 py-0.5 text-[10.5px] font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#F4F4F5] active:scale-95"
                    >
                      Xem phòng thử
                    </button>
                    <button
                      type="button"
                      onClick={handleShufflePair}
                      className="rounded-full border border-[#111111]/15 bg-white px-3 py-0.5 text-[10.5px] font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-white active:scale-95"
                    >
                      Đổi gợi ý khác
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#111111] sm:text-sm">
                    {pickedTop.name} + {pickedBottom.name} + {pickedShoe.name}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#52525B]">
                    <span className="inline-flex items-center gap-1">
                      Size Áo:
                      {pickedTop.sizes.slice(0, 4).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setPairTopSize(s)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            pairTopSize === s
                              ? 'bg-[#111111] text-white'
                              : 'bg-white text-[#52525B] hover:text-[#111111]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      Size Quần:
                      {pickedBottom.sizes.slice(0, 4).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setPairBottomSize(s)}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            pairBottomSize === s
                              ? 'bg-[#111111] text-white'
                              : 'bg-white text-[#52525B] hover:text-[#111111]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                <span className="font-display text-base font-bold tabular-nums text-[#111111]">
                  {formatVND(pickedTop.price + pickedBottom.price + pickedShoe.price)}
                </span>
                <button
                  type="button"
                  onClick={handleAddPickedPair}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
                >
                  {pairAdded ? 'Đã thêm cả bộ' : 'Thêm cả bộ vào giỏ'}
                </button>
              </div>
            </motion.div>
          )}

          {/* Floating Bottom-Center 3-Piece Outfit Pill Dock on standalone /gia-treo (reveals after scroll) */}
          {!embedded &&
            showFloatingDock &&
            pickedTop &&
            pickedBottom &&
            pickedShoe &&
            !selectedState &&
            !mirrorOpen && (
            <div className="pointer-events-auto fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-[#111111]/12 bg-white/95 px-3.5 py-2 shadow-[0_16px_42px_rgba(17,17,17,0.16)] backdrop-blur-xl md:flex">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMirrorOpen(true)}
                  title={`Áo: ${pickedTop.name}`}
                  className="studio-stage h-9 w-8 overflow-hidden rounded-lg ring-1 ring-black/8 transition-transform hover:scale-105"
                >
                  <img
                    src={pickedTop.cutout.cutoutUrl}
                    alt={pickedTop.name}
                    className="h-full w-full object-contain p-0.5"
                  />
                </button>
                <span className="text-[11px] font-bold text-[#9CA3AF]">+</span>
                <button
                  type="button"
                  onClick={() => setMirrorOpen(true)}
                  title={`Quần: ${pickedBottom.name}`}
                  className="studio-stage h-9 w-8 overflow-hidden rounded-lg ring-1 ring-black/8 transition-transform hover:scale-105"
                >
                  <img
                    src={pickedBottom.cutout.cutoutUrl}
                    alt={pickedBottom.name}
                    className="h-full w-full object-contain p-0.5"
                  />
                </button>
                <span className="text-[11px] font-bold text-[#9CA3AF]">+</span>
                <button
                  type="button"
                  onClick={() => setPickedShoeIdx((i) => (i + 1) % SNEAKERS.length)}
                  title={`Đổi giày: ${pickedShoe.name}`}
                  className="studio-stage h-9 w-8 overflow-hidden rounded-lg ring-1 ring-black/8 transition-transform hover:scale-105"
                >
                  <img
                    src={pickedShoe.cutoutUrl}
                    alt={pickedShoe.name}
                    className="h-full w-full object-contain p-0.5"
                  />
                </button>
              </div>

              <div className="h-6 w-px bg-[#111111]/12" />

              <div className="shrink-0 whitespace-nowrap">
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                  {t('Bộ đang chọn', 'Selected look')}
                </p>
                <p className="text-xs font-bold tabular-nums text-[#111111]">
                  {formatVND(pickedTop.price + pickedBottom.price + pickedShoe.price)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMirrorOpen(true)}
                className="shrink-0 whitespace-nowrap rounded-full border border-[#111111]/15 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111111] transition-all hover:bg-[#F4F4F5] active:scale-95"
              >
                {t('Phòng thử đồ', 'Fitting room')}
              </button>

              <button
                type="button"
                onClick={handleShufflePair}
                title={t('Đổi bộ khác', 'Shuffle outfit')}
                className="shrink-0 whitespace-nowrap rounded-full bg-[#F4F4F5] px-3 py-1.5 text-[11px] font-semibold text-[#111111] transition-all hover:bg-[#111111] hover:text-white active:scale-95"
              >
                {t('Đổi bộ khác', 'Shuffle')}
              </button>

              <button
                type="button"
                onClick={handleAddPickedPair}
                className="shrink-0 whitespace-nowrap rounded-full bg-[#111111] px-4 py-2 text-[11px] font-semibold text-white transition-all hover:bg-[#9E1B24] active:scale-95"
              >
                {pairAdded ? t('Đã thêm', 'Added') : t('Mua cả bộ', 'Shop look')}
              </button>
            </div>
          )}

          {/* ===================== VERTICAL 3-PIECE OUTFIT FITTING MIRROR MODAL ===================== */}
          <AnimatePresence>
            {mirrorOpen && pickedTop && pickedBottom && pickedShoe && (
              <motion.div
                ref={mirrorModalRef}
                role="dialog"
                aria-modal="true"
                aria-label="Phòng thử đồ phối bộ"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => setMirrorOpen(false)}
                className="fixed inset-0 z-[95] flex items-center justify-center overscroll-contain bg-[#111111]/45 px-3 py-4 backdrop-blur-sm sm:px-4"
              >
                <motion.div
                  data-lenis-prevent
                  data-modal-scroll
                  initial={{ scale: 0.94, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.96, opacity: 0, y: 10 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 gap-6 overflow-y-auto overscroll-contain rounded-3xl border border-[#111111]/12 bg-white p-5 shadow-2xl md:grid-cols-12 md:gap-8 md:p-7"
                >
                  {/* Full-Length Boutique Fitting Mirror Column */}
                  <div className="studio-stage relative flex flex-col items-center justify-between rounded-3xl border border-[#111111]/10 px-4 py-5 md:col-span-6">
                    <div className="mb-2 flex w-full items-center justify-between text-[10px] font-bold uppercase tracking-[0.12em] text-[#6B7280]">
                      <span>PHÒNG THỬ ĐỒ</span>
                      <span>03 MÓN PHỐI CÙNG</span>
                    </div>

                    {/* Top Layer Slot */}
                    <div className="flex w-full items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => cycleMirrorTop(-1)}
                        aria-label="Áo trước trong gương"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] shadow-2xs transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <div className="w-[146px] sm:w-[172px]">
                        <CutoutGarment
                          styleConfig={pickedTop.cutout}
                          alt={pickedTop.name}
                          sideTilt={0}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleMirrorTop(1)}
                        aria-label="Áo sau trong gương"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] shadow-2xs transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>

                    {/* Bottom Layer Slot */}
                    <div className="-mt-4 flex w-full items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => cycleMirrorBottom(-1)}
                        aria-label="Quần trước trong gương"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] shadow-2xs transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <div className="w-[140px] sm:w-[166px]">
                        <CutoutGarment
                          styleConfig={pickedBottom.cutout}
                          alt={pickedBottom.name}
                          sideTilt={0}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleMirrorBottom(1)}
                        aria-label="Quần sau trong gương"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] shadow-2xs transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>

                    {/* Sneaker Base Slot */}
                    <div className="mt-1 flex w-full items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPickedShoeIdx((i) => (i - 1 + SNEAKERS.length) % SNEAKERS.length)
                        }
                        aria-label="Giày trước trong gương"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] shadow-2xs transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <div className="h-[64px] w-[124px]">
                        <img
                          src={pickedShoe.cutoutUrl}
                          alt={pickedShoe.name}
                          className="h-full w-full object-contain drop-shadow-[0_8px_12px_rgba(17,17,17,0.16)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setPickedShoeIdx((i) => (i + 1) % SNEAKERS.length)}
                        aria-label="Giày sau trong gương"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/12 bg-white text-[#111111] shadow-2xs transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Mirror Styling Controls & 1-Click Set Checkout Column */}
                  <div className="flex flex-col justify-between md:col-span-6">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6B7280]">
                            PHÒNG THỬ ĐỒ · 03 MÓN
                          </span>
                          <h3 className="mt-1.5 font-display text-2xl font-bold text-[#111111]">
                            Phối Thử Cả Bộ
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMirrorOpen(false)}
                          aria-label="Đóng gương thử đồ"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 text-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      {/* 3 Selected Garment Cards with Color & Size Controls */}
                      <div className="mt-4 space-y-3">
                        {/* 1. TOP */}
                        <div className="rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] p-3">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[#111111]">1. {pickedTop.name}</span>
                            <span className="font-semibold tabular-nums text-[#9E1B24]">
                              {formatVND(pickedTop.price)}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {basePickedTop?.colorVariants?.map((cv, idx) => (
                                <button
                                  key={cv.name}
                                  type="button"
                                  title={cv.name}
                                  onClick={() => setPickedTopVarIdx(idx)}
                                  className={`h-4 w-4 rounded-full border ${
                                    pickedTopVarIdx === idx
                                      ? 'scale-110 border-[#111111] ring-2 ring-[#111111]/20'
                                      : 'border-black/20'
                                  }`}
                                  style={{ backgroundColor: cv.hex }}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-1">
                              {pickedTop.sizes.slice(0, 4).map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setPairTopSize(s)}
                                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors ${
                                    pairTopSize === s
                                      ? 'bg-[#111111] text-white'
                                      : 'bg-white text-[#52525B] hover:text-[#111111]'
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 2. BOTTOM */}
                        <div className="rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] p-3">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[#111111]">2. {pickedBottom.name}</span>
                            <span className="font-semibold tabular-nums text-[#9E1B24]">
                              {formatVND(pickedBottom.price)}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {basePickedBottom?.colorVariants?.map((cv, idx) => (
                                <button
                                  key={cv.name}
                                  type="button"
                                  title={cv.name}
                                  onClick={() => setPickedBottomVarIdx(idx)}
                                  className={`h-4 w-4 rounded-full border ${
                                    pickedBottomVarIdx === idx
                                      ? 'scale-110 border-[#111111] ring-2 ring-[#111111]/20'
                                      : 'border-black/20'
                                  }`}
                                  style={{ backgroundColor: cv.hex }}
                                />
                              ))}
                            </div>
                            <div className="flex items-center gap-1">
                              {pickedBottom.sizes.slice(0, 4).map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setPairBottomSize(s)}
                                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors ${
                                    pairBottomSize === s
                                      ? 'bg-[#111111] text-white'
                                      : 'bg-white text-[#52525B] hover:text-[#111111]'
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 3. SNEAKER */}
                        <div className="rounded-2xl border border-[#111111]/10 bg-[#FAFAFA] p-3">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[#111111]">3. {pickedShoe.name}</span>
                            <span className="font-semibold tabular-nums text-[#9E1B24]">
                              {formatVND(pickedShoe.price)}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-[#6B7280]">
                            <span>{pickedShoe.colorway}</span>
                            <div className="flex items-center gap-1">
                              {['40', '41', '42', '43'].map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() => setPairShoeSize(sz)}
                                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition-colors ${
                                    pairShoeSize === sz
                                      ? 'bg-[#111111] text-white'
                                      : 'bg-white text-[#52525B] hover:text-[#111111]'
                                  }`}
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[#111111]/10 pt-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-medium text-[#6B7280]">Tổng cả set 3 món</span>
                        <span className="font-display text-xl font-bold tabular-nums text-[#111111]">
                          {formatVND(pickedTop.price + pickedBottom.price + pickedShoe.price)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleShufflePair}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#111111]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#F4F4F5] active:scale-95"
                        >
                          Đổi gợi ý khác
                        </button>
                        <button
                          type="button"
                          onClick={handleAddPickedPair}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#9E1B24] active:scale-[0.98]"
                        >
                          {pairAdded ? 'Đã thêm cả bộ vào giỏ' : 'Thêm cả bộ vào giỏ'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ===================== FOREGROUND SELECTED ITEM MODAL ===================== */}
          <AnimatePresence>
            {selectedState && activeSelectedGarment && (
              <motion.div
                ref={detailModalRef}
                role="dialog"
                aria-modal="true"
                aria-label={activeSelectedGarment.name}
                key={selectedState.garment.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => setSelectedState(null)}
                className="fixed inset-0 z-[95] flex items-center justify-center overscroll-contain bg-white/88 px-4 backdrop-blur-sm"
              >
                <div
                  data-lenis-prevent
                  data-modal-scroll
                  onClick={(e) => e.stopPropagation()}
                  className="relative mx-auto grid max-h-[92vh] w-full max-w-4xl grid-cols-1 items-center gap-6 overflow-y-auto overscroll-contain rounded-3xl border border-[#111111]/12 bg-white p-6 shadow-2xl md:grid-cols-12 md:gap-8 md:p-8"
                >
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                    className="relative mx-auto flex w-full max-w-[340px] items-center justify-center gap-2 md:col-span-6"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const list = selectedState.shelfItems;
                        const cur = list.findIndex((g) => g.id === selectedState.garment.id);
                        const prevIdx = (cur - 1 + list.length) % list.length;
                        handleOpenGarment(list[prevIdx], selectedState.rackType, list);
                      }}
                      aria-label="Món trước"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <div ref={modalImgRef} className="w-[210px] sm:w-[250px] md:w-[270px]">
                      <CutoutGarment
                        styleConfig={activeSelectedGarment.cutout}
                        alt={activeSelectedGarment.name}
                        sideTilt={0}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const list = selectedState.shelfItems;
                        const cur = list.findIndex((g) => g.id === selectedState.garment.id);
                        const nextIdx = (cur + 1) % list.length;
                        handleOpenGarment(list[nextIdx], selectedState.rackType, list);
                      }}
                      aria-label="Món tiếp theo"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </motion.div>

                  <div className="mx-auto w-full max-w-sm md:col-span-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-medium text-[#6B7280]">
                          {activeSelectedGarment.category} · {activeSelectedGarment.colorway}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold text-[#111111]">
                          {activeSelectedGarment.name}
                        </h3>
                        <div className="mt-1 flex items-center gap-3">
                          <p className="text-base font-semibold text-[#111111]">
                            {formatVND(activeSelectedGarment.price)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedState(null)}
                        aria-label="Đóng"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 text-[#111111] hover:bg-[#111111] hover:text-white"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    {/* Color Swatch Selector */}
                    {selectedState.garment.colorVariants &&
                      selectedState.garment.colorVariants.length > 1 && (
                        <div className="mt-4">
                          <p className="mb-2 text-xs font-medium text-[#6B7280]">
                            Chọn màu: <strong className="text-[#111111]">{activeSelectedGarment.colorway}</strong>
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {selectedState.garment.colorVariants.map((v, idx) => (
                              <button
                                key={v.name}
                                type="button"
                                onClick={() => setVariantIdx(idx)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                  idx === variantIdx
                                    ? 'border-[#111111] bg-[#111111] text-white'
                                    : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                                }`}
                              >
                                <span
                                  className="h-3 w-3 rounded-full border border-black/15"
                                  style={{ backgroundColor: v.hex }}
                                />
                                <span>{localizeCatalogText(v.name, lang)}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Size Picker */}
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-medium text-[#6B7280]">
                        Chọn size: <strong className="text-[#111111]">{selectedSize}</strong>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeSelectedGarment.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`min-w-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              selectedSize === size
                                ? 'border-[#111111] bg-[#111111] text-white'
                                : 'border-[#111111]/20 text-[#111111] hover:border-[#111111]'
                            }`}
                          >
                            {size === 'ONE SIZE' ? 'OS' : size}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleAddSelected}
                        className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#9E1B24]"
                      >
                        {justAdded ? (
                          <>
                            <Check size={14} />
                            <span>{t('Đã thêm vào giỏ hàng', 'Added to Bag')}</span>
                          </>
                        ) : (
                          <span>{t('Thêm vào giỏ hàng', 'Add to Bag')} — {formatVND(activeSelectedGarment.price)}</span>
                        )}
                      </button>
                      <WishlistHeartButton
                        itemId={getBaseGarmentId(activeSelectedGarment.id)}
                        itemName={activeSelectedGarment.name}
                        preferredSize={selectedSize}
                        originRef={modalImgRef}
                        size="lg"
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-[#6B7280]">
                      <button
                        type="button"
                        onClick={() => setShowMaterialNote((v) => !v)}
                        className="hover:text-[#111111]"
                      >
                        Chi tiết chất liệu {showMaterialNote ? '↑' : '↓'}
                      </button>

                      <Link
                        to={`/san-pham/${getBaseGarmentId(activeSelectedGarment.id)}`}
                        onClick={() => setSelectedState(null)}
                        className="hover:text-[#111111]"
                      >
                        Xem trang sản phẩm →
                      </Link>
                    </div>

                    {showMaterialNote && (
                      <div className="mt-3 border-t border-[#111111]/10 pt-3 text-xs leading-relaxed text-[#6B7280]">
                        <p className="font-medium text-[#111111]">{activeSelectedGarment.composition}</p>
                        <p className="mt-1">{activeSelectedGarment.fabricNote}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Standalone Unified Grid Below the Interactive Racks */}
        {!embedded && (
          <div className="mt-16 border-t border-[#111111]/10 pt-12">
            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#111111]">
                  {activeGridHeading}
                </h2>
                <p className="mt-1 text-xs text-[#6B7280]">
                  {t(
                    'Chọn chấm màu trực tiếp dưới mỗi ảnh để đổi màu · Sản phẩm gắn nhãn ',
                    'Click any color dot below a card to switch finish · Pieces tagged '
                  )}
                  <strong className="font-semibold text-[#111111]">
                    {t('Nam & Nữ', 'Unisex')}
                  </strong>
                  {t(' mặc chung cho cả hai giới', ' fit both Men & Women')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative w-56">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
                  />
                  <input
                    type="search"
                    value={gridSearch}
                    onChange={(e) => setGridSearch(e.target.value)}
                    placeholder={t('Tìm tên áo, quần, màu sắc...', 'Search garments, colors...')}
                    aria-label={t('Tìm nhanh sản phẩm trên kệ', 'Quick search items on rack')}
                    className="w-full rounded-full border border-[#111111]/15 bg-white py-1.5 pl-8 pr-3 text-xs text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <select
                  aria-label={t('Sắp xếp theo giá', 'Sort by price')}
                  value={gridSort}
                  onChange={(e) => setGridSort(e.target.value as GridSort)}
                  className="rounded-full border border-[#111111]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  <option value="default">{t('Mặc định theo kệ', 'Default Rack Order')}</option>
                  <option value="price-asc">{t('Giá: Thấp đến Cao', 'Price: Low to High')}</option>
                  <option value="price-desc">{t('Giá: Cao đến Thấp', 'Price: High to Low')}</option>
                </select>

                {(activeShelfFilter !== 'all' || genderFilter !== 'all' || gridColor !== 'all' || gridSearch) && (
                  <button
                    type="button"
                    onClick={() => {
                      setGenderFilter('all');
                      setActiveShelfFilter('all');
                      setGridColor('all');
                      setGridSearch('');
                      updateUrlFilters('all', 'all');
                    }}
                    className="rounded-full border border-[#111111]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                  >
                    {t('Xem tất cả', 'View All')}
                  </button>
                )}
              </div>
            </div>

            {/* Color Swatch Filter Strip */}
            <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-[#111111]/8 pb-5">
              <span className="text-[11px] font-semibold text-[#6B7280]">
                {t('Lọc nhanh màu:', 'Color Filter:')}
              </span>
              {GRID_COLOR_FILTERS.map((cf) => {
                const active = gridColor === cf.id;
                return (
                  <button
                    key={cf.id}
                    type="button"
                    onClick={() => setGridColor(cf.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#111111]/12 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
                    }`}
                  >
                    {cf.hex && (
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: cf.hex }}
                      />
                    )}
                    <span>{lang === 'en' ? cf.enLabel : cf.label}</span>
                  </button>
                );
              })}
            </div>

            {filteredGridItems.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
                {filteredGridItems.map((g) => (
                  <ProductCard
                    key={g.id}
                    garment={g}
                    onQuickView={onQuickView}
                    preferWomensView={genderFilter === 'nu'}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] px-6 py-12 text-center">
                <p className="text-sm font-semibold text-[#111111]">
                  Không tìm thấy mẫu phù hợp với bộ lọc hiện tại
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setGridColor('all');
                    setGridSearch('');
                  }}
                  className="mt-3 rounded-full bg-[#111111] px-5 py-2 text-xs font-semibold text-white hover:bg-[#9E1B24]"
                >
                  Xóa lọc màu &amp; từ khóa
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
