import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Check } from 'lucide-react';
import {
  MODEL_LINEUP,
  WOMENS_MODEL_LINEUP,
  GARMENTS,
  SNEAKERS,
  formatVND,
} from '../data/atelierData';
import { Garment } from '../types/atelier';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { WishlistHeartButton } from '../components/ui/WishlistHeartButton';
import { getBaseGarmentId } from '../utils/variantHelper';
import { localizeCatalogText } from '../utils/catalogI18n';

interface LookbookPageProps {
  onSelectGarment: (garment: Garment, enableLoupe?: boolean) => void;
  embedded?: boolean;
}

const LINEUP_SLOTS = [
  { x: -120, y: 14, scale: 1.0, zIndex: 35, opacity: 1 },
  { x: -18, y: -10, scale: 0.82, zIndex: 28, opacity: 0.95 },
  { x: 66, y: -30, scale: 0.68, zIndex: 22, opacity: 0.88 },
  { x: 138, y: -48, scale: 0.56, zIndex: 16, opacity: 0.78 },
  { x: 196, y: -62, scale: 0.46, zIndex: 10, opacity: 0.68 },
];

export function LookbookPage({ embedded = false }: LookbookPageProps) {
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const rawGender = searchParams.get('gioi-tinh');

  const topImgRef = useRef<HTMLImageElement>(null);
  const shoeImgRef = useRef<HTMLImageElement>(null);
  const pantsImgRef = useRef<HTMLImageElement>(null);

  const [lookGender, setLookGender] = useState<'nam' | 'nu'>(() =>
    rawGender === 'nu' ? 'nu' : 'nam'
  );
  const [activeModelIdx, setActiveModelIdx] = useState(0);
  const [focusZoom, setFocusZoom] = useState(false);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<'top' | 'shoe' | 'pants' | null>(null);

  useEffect(() => {
    if (rawGender === 'nu' || rawGender === 'nam') {
      setLookGender(rawGender);
      setActiveModelIdx(0);
    }
  }, [rawGender]);

  const activeLineup = lookGender === 'nu' ? WOMENS_MODEL_LINEUP : MODEL_LINEUP;
  const totalModels = activeLineup.length;
  const activeLook = activeLineup[activeModelIdx % totalModels] ?? activeLineup[0];
  const lookSize = activeLook.heightInfo.includes('size S')
    ? 'S'
    : activeLook.heightInfo.includes('size M')
    ? 'M'
    : 'L';

  const [topSize, setTopSize] = useState(lookSize);
  const [pantsSize, setPantsSize] = useState(lookSize);
  const [shoeSize, setShoeSize] = useState(lookGender === 'nu' ? '38' : '42');

  useEffect(() => {
    setTopSize(lookSize);
    setPantsSize(lookSize);
    setShoeSize(lookGender === 'nu' ? '38' : '42');
  }, [activeModelIdx, lookSize, lookGender]);

  const topGarment =
    GARMENTS.find((g) => g.id === activeLook.items.topGarmentId) ?? GARMENTS[0];
  const pantsGarment =
    GARMENTS.find((g) => g.id === activeLook.items.pantsId) ?? null;
  const sneaker =
    SNEAKERS.find((s) => s.id === activeLook.items.sneakerId) ?? SNEAKERS[0];

  const topPreviewSrc =
    hoveredItem === 'top'
      ? topGarment.angles[1]?.src ?? topGarment.angles[2]?.src ?? topGarment.cutout.cutoutUrl
      : topGarment.cutout.cutoutUrl;
  const pantsPreviewSrc =
    hoveredItem === 'pants'
      ? pantsGarment?.angles[1]?.src ??
        pantsGarment?.angles[2]?.src ??
        activeLook.pantsCutoutUrl
      : activeLook.pantsCutoutUrl;

  const fullLookPrice =
    topGarment.price + (pantsGarment?.price ?? activeLook.items.pantsPrice) + sneaker.price;

  const flashAdded = (msg: string) => {
    setAddedMessage(msg);
    window.setTimeout(() => setAddedMessage(null), 1800);
  };

  const shoeSizes = lookGender === 'nu' ? ['36', '37', '38', '39', '40'] : ['39', '40', '41', '42', '43'];

  const bottomCategoryLabel = activeLook.items.pantsId.includes('dress')
    ? t('ĐẦM', 'DRESS')
    : activeLook.items.pantsId.includes('skirt')
    ? t('CHÂN VÁY', 'SKIRT')
    : t('QUẦN', 'BOTTOMS');

  const handleAddTop = (customDelayMs?: number) => {
    addToCart(topGarment, topSize, false, topImgRef.current, customDelayMs);
    if (typeof customDelayMs !== 'number') {
      flashAdded(t(`Đã thêm ${topGarment.name} (${topSize})`, `Added ${topGarment.name} (${topSize})`));
    }
  };

  const handleAddPants = (customDelayMs?: number) => {
    const resolvedPants: Garment = pantsGarment ?? {
      ...topGarment,
      id: activeLook.items.pantsId,
      code: 'PNT-26',
      name: activeLook.items.pantsName,
      price: activeLook.items.pantsPrice,
      colorway: 'Chuẩn phom Lookbook',
      angles: [{ label: 'Chính diện', src: activeLook.pantsCutoutUrl }],
    };
    addToCart(resolvedPants, pantsSize, false, pantsImgRef.current, customDelayMs);
    if (typeof customDelayMs !== 'number') {
      flashAdded(t(`Đã thêm ${resolvedPants.name} (${pantsSize})`, `Added ${resolvedPants.name} (${pantsSize})`));
    }
  };

  const handleAddShoe = (customDelayMs?: number) => {
    const virtualShoe: Garment = {
      ...topGarment,
      id: sneaker.id,
      code: sneaker.code,
      name: sneaker.name,
      price: sneaker.price,
      colorway: sneaker.colorway,
      angles: [{ label: 'Chính diện', src: sneaker.cutoutUrl }],
    };
    addToCart(virtualShoe, shoeSize, false, shoeImgRef.current, customDelayMs);
    if (typeof customDelayMs !== 'number') {
      flashAdded(t(`Đã thêm giày ${sneaker.name} (${shoeSize})`, `Added ${sneaker.name} (${shoeSize})`));
    }
  };

  const handleAddFullLook = () => {
    // Launch strictly top-to-bottom visual order: Row 1 (Top, 0ms) -> Row 2 (Shoes, 520ms) -> Row 3 (Bottoms, 1040ms)
    handleAddTop(0);
    handleAddShoe(520);
    handleAddPants(1040);
    flashAdded(t('Đang thêm lần lượt 3 món vào giỏ hàng!', 'Adding 3-piece outfit sequentially!'));
  };

  const cyclePrev = () =>
    setActiveModelIdx((i) => (i - 1 + totalModels) % totalModels);
  const cycleNext = () =>
    setActiveModelIdx((i) => (i + 1) % totalModels);

  return (
    <section
      className={`relative overflow-hidden bg-[#FFFFFF] text-[#111111] ${
        embedded ? 'border-t border-[#111111]/10 py-10 md:py-14' : 'min-h-screen pb-16 pt-[76px] md:pt-[94px]'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-12 lg:gap-8">
          {/* LEFT 7 COLUMNS: ARCHITECTURAL STUDIO STAGE WITH 5 DIAGONAL MODELS */}
          <div className="studio-alcove relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-3xl border border-[#111111]/8 p-5 shadow-[0_14px_36px_rgba(17,17,17,0.04)] sm:p-7 md:col-span-7 md:min-h-[600px] lg:col-span-8">
            {/* Top Editorial Title + Gender Switcher + 5 Style Switcher Pills */}
            <div className="relative z-30 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  {embedded ? (
                    <h2 className="font-editorial text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                      {t('Gợi Ý Phối Đồ', 'Style Lineup')}
                    </h2>
                  ) : (
                    <h1 className="font-editorial text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                      {t('Gợi Ý Phối Đồ', 'Style Lineup')}
                    </h1>
                  )}
                  <p className="mt-1.5 text-xs text-[#6B6B6A]">
                    {focusZoom
                      ? t(
                          'Đang phóng to bộ đồ đã chọn — Bấm vào người mẫu để quay lại hàng 5 bộ.',
                          'Zoomed into selected outfit — Click again to return to lineup.'
                        )
                      : t(
                          'Chọn Phối Đồ Nam hoặc Phối Đồ Nữ, rồi bấm trực tiếp vào từng bộ để xem chi tiết.',
                          'Switch between Men & Women curations and click any look to inspect.'
                        )}
                  </p>
                </div>

                {/* Gender Switcher for Lookbook */}
                <div
                  role="tablist"
                  aria-label={t('Chọn phối đồ Nam hoặc Nữ', 'Select Men or Women styling')}
                  className="inline-flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-black/8"
                >
                  {(
                    [
                      { id: 'nam', label: t('Phối Đồ Nam (05 Bộ)', 'Men (05 Looks)') },
                      { id: 'nu', label: t('Phối Đồ Nữ (05 Bộ)', 'Women (05 Looks)') },
                    ] as const
                  ).map((g) => {
                    const active = lookGender === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setLookGender(g.id);
                          setActiveModelIdx(0);
                          setFocusZoom(false);
                        }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                          active
                            ? g.id === 'nu'
                              ? 'bg-[#9E1B24] text-white shadow-2xs'
                              : 'bg-[#111111] text-white shadow-2xs'
                            : 'text-[#52525B] hover:text-[#111111]'
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {activeLineup.map((m, idx) => {
                  const active = idx === activeModelIdx;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveModelIdx(idx)}
                      className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold tabular-nums transition-all active:scale-95 ${
                        active
                          ? 'bg-[#111111] text-white shadow-2xs'
                          : 'border border-[#111111]/12 bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
                      }`}
                    >
                      {t('Bộ', 'Look')} {m.number}
                    </button>
                  );
                })}
                {focusZoom && (
                  <button
                    type="button"
                    onClick={() => setFocusZoom(false)}
                    className="rounded-full border border-[#9E1B24]/30 bg-white px-3 py-1 text-[10.5px] font-semibold text-[#9E1B24] transition-all hover:bg-[#9E1B24] hover:text-white active:scale-95"
                  >
                    ← {t('Xem 5 bộ', 'View all 5')}
                  </button>
                )}
              </div>
            </div>

            {/* 5 Cutout Looks in 3D Diagonal Lineup */}
            <div className="lookbook-studio-stage relative my-auto mt-4 flex h-[450px] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#111111]/6 dark:border-white/15">
              {activeLineup.map((model, idx) => {
                const slotIdx = (idx - activeModelIdx + totalModels) % totalModels;
                const slot = LINEUP_SLOTS[slotIdx];
                const isFront = slotIdx === 0;

                // When focusZoom is active, center the front model cleanly without CPU filter blur overhead
                const targetX = focusZoom ? (isFront ? 0 : slot.x + 120) : slot.x;
                const targetY = focusZoom ? (isFront ? 10 : slot.y) : slot.y;
                const targetScale = focusZoom ? (isFront ? 1.12 : slot.scale * 0.85) : slot.scale;
                const targetOpacity = focusZoom ? (isFront ? 1 : 0) : slot.opacity;

                return (
                  <motion.div
                    key={model.id}
                    onClick={() => {
                      if (isFront) {
                        setFocusZoom((v) => !v);
                      } else {
                        setActiveModelIdx(idx);
                      }
                    }}
                    animate={{
                      x: targetX,
                      y: targetY,
                      scale: targetScale,
                      opacity: targetOpacity,
                      zIndex: slot.zIndex,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 220,
                      damping: 26,
                      mass: 0.78,
                    }}
                    style={{ pointerEvents: focusZoom && !isFront ? 'none' : 'auto' }}
                    className="absolute flex h-[420px] w-[210px] cursor-pointer flex-col items-center justify-end will-change-transform"
                  >
                    <img
                      src={model.cutoutUrl}
                      alt={model.modelName}
                      decoding="async"
                      draggable={false}
                      className="relative z-10 max-h-full w-auto object-contain select-none drop-shadow-[0_18px_24px_rgba(17,17,17,0.2)]"
                    />
                    {/* Realistic Elliptical Floor Contact Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none -mt-3 h-5 w-36 rounded-full bg-[radial-gradient(closest-side,rgba(17,17,17,0.26),transparent)]"
                    />
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom-Left Controls (< 01 / 05 > + Model Height Info) — Exact 00:18 - 00:25 */}
            <div className="relative z-30 flex flex-wrap items-center gap-5 pt-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={cyclePrev}
                  aria-label="Người mẫu trước"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111111]/20 text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
                >
                  <ChevronLeft size={13} />
                </button>
                <span className="text-xs font-semibold tabular-nums tracking-[0.12em]">
                  {activeLook.number} / 0{totalModels}
                </span>
                <button
                  type="button"
                  onClick={cycleNext}
                  aria-label="Người mẫu tiếp theo"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#111111]/20 text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
                >
                  <ChevronRight size={13} />
                </button>
              </div>

              <span className="text-xs text-[#6B6B6A]">·</span>
              <p className="text-xs text-[#6B6B6A]">{activeLook.heightInfo}</p>
            </div>
          </div>

          {/* RIGHT 4-5 COLUMNS: CURVED OUTFIT SIDEBAR */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#111111]/8 bg-[#FAFAFA] p-5 md:col-span-5 md:p-6 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#111111]">
                  {t('Trong bộ trang phục này', 'In This Outfit')}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6B6B6A] ring-1 ring-black/6">
                  {t('03 món', '03 items')}
                </span>
              </div>

              <div className="divide-y divide-[#111111]/8 border-t border-[#111111]/8">
                {/* Item 1: Top / Hoodie / Sweatshirt */}
                <div
                  data-fly-scope
                  onMouseEnter={() => setHoveredItem('top')}
                  onMouseLeave={() => setHoveredItem(null)}
                  className="flex items-start gap-3.5 py-4"
                >
                  <Link
                    to={`/san-pham/${topGarment.id}`}
                    className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 ring-1 ring-black/5 transition-transform hover:scale-105"
                  >
                    <img
                      ref={topImgRef}
                      src={topPreviewSrc}
                      alt={topGarment.name}
                      decoding="async"
                      className={`h-full w-full ${
                        topPreviewSrc.includes('/detail-') ? 'object-cover rounded-lg' : 'object-contain'
                      }`}
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                        {t('ÁO', 'TOP')} · SIZE {topSize}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#111111]">
                        {formatVND(topGarment.price)}
                      </span>
                    </div>
                    <Link
                      to={`/san-pham/${topGarment.id}`}
                      className="mt-0.5 line-clamp-1 block text-xs font-semibold text-[#111111] hover:underline"
                    >
                      {localizeCatalogText(topGarment.name, lang)}
                    </Link>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {['S', 'M', 'L', 'XL'].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setTopSize(s)}
                            className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-all active:scale-95 ${
                              topSize === s
                                ? 'bg-[#111111] text-[#FFFFFF]'
                                : 'bg-white text-[#6B6B6A] ring-1 ring-black/6 hover:text-[#111111]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <WishlistHeartButton
                          itemId={getBaseGarmentId(topGarment.id)}
                          itemName={topGarment.name}
                          preferredSize={topSize}
                          originRef={topImgRef}
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddTop()}
                          aria-label={`Thêm ${topGarment.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-90"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Item 2: Sneaker */}
                <div data-fly-scope className="flex items-start gap-3.5 py-4">
                  <Link
                    to="/giay"
                    className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-black/5 transition-transform hover:scale-105"
                  >
                    <img
                      ref={shoeImgRef}
                      src={sneaker.cutoutUrl}
                      alt={sneaker.name}
                      decoding="async"
                      className="max-h-full w-auto object-contain"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                        {t('GIÀY', 'SHOES')} · SIZE {shoeSize}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#111111]">
                        {formatVND(sneaker.price)}
                      </span>
                    </div>
                    <Link
                      to="/giay"
                      className="mt-0.5 line-clamp-1 block text-xs font-semibold text-[#111111] hover:underline"
                    >
                      {sneaker.name}
                    </Link>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {shoeSizes.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setShoeSize(s)}
                            className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold tabular-nums transition-all active:scale-95 ${
                              shoeSize === s
                                ? 'bg-[#111111] text-[#FFFFFF]'
                                : 'bg-white text-[#6B6B6A] ring-1 ring-black/6 hover:text-[#111111]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <WishlistHeartButton
                          itemId={sneaker.id}
                          itemName={sneaker.name}
                          preferredSize={shoeSize}
                          originRef={shoeImgRef}
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddShoe()}
                          aria-label={`Thêm ${sneaker.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-90"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Item 3: Trousers / Skirt / Dress */}
                <div
                  data-fly-scope
                  onMouseEnter={() => setHoveredItem('pants')}
                  onMouseLeave={() => setHoveredItem(null)}
                  className="flex items-start gap-3.5 py-4"
                >
                  <Link
                    to={`/san-pham/${activeLook.items.pantsId}`}
                    className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 ring-1 ring-black/5 transition-transform hover:scale-105"
                  >
                    <img
                      ref={pantsImgRef}
                      src={pantsPreviewSrc}
                      alt={pantsGarment?.name ?? activeLook.items.pantsName}
                      decoding="async"
                      className={`h-full w-full ${
                        pantsPreviewSrc.includes('/detail-') ? 'object-cover rounded-lg' : 'object-contain'
                      }`}
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                        {bottomCategoryLabel} · SIZE {pantsSize}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#111111]">
                        {formatVND(activeLook.items.pantsPrice)}
                      </span>
                    </div>
                    <Link
                      to={`/san-pham/${activeLook.items.pantsId}`}
                      className="mt-0.5 line-clamp-1 block text-xs font-semibold text-[#111111] hover:underline"
                    >
                      {localizeCatalogText(pantsGarment?.name ?? activeLook.items.pantsName, lang)}
                    </Link>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {['S', 'M', 'L', 'XL'].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setPantsSize(s)}
                            className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition-all active:scale-95 ${
                              pantsSize === s
                                ? 'bg-[#111111] text-[#FFFFFF]'
                                : 'bg-white text-[#6B6B6A] ring-1 ring-black/6 hover:text-[#111111]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <WishlistHeartButton
                          itemId={getBaseGarmentId(activeLook.items.pantsId)}
                          itemName={activeLook.items.pantsName}
                          preferredSize={pantsSize}
                          originRef={pantsImgRef}
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddPants()}
                          aria-label={`Thêm ${activeLook.items.pantsName}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-white text-[#111111] transition-all hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-90"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Full-Look Purchase Bar */}
            <div className="mt-6 border-t border-[#111111]/10 pt-4">
              <div className="mb-3 flex items-baseline justify-between text-xs">
                <span className="text-[#6B6B6A]">{t('Tổng cả bộ (03 món)', 'Full outfit (03 items)')}</span>
                <span className="font-bold tabular-nums text-[#111111]">
                  {formatVND(fullLookPrice)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleAddFullLook}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-3.5 text-xs font-semibold text-[#FFFFFF] transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
              >
                <span>{t('Thêm cả bộ vào giỏ', 'Add Full Look to Bag')}</span>
                <span>→</span>
              </button>

              <AnimatePresence>
                {addedMessage && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#9E1B24]"
                  >
                    <Check size={14} />
                    <span>{addedMessage}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
