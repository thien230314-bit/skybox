import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CAMPAIGN_MOSAIC, GARMENTS, SNEAKERS, formatVND } from '../../data/atelierData';
import { Garment } from '../../types/atelier';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { resolveGarmentVariant } from '../../utils/variantHelper';

interface HeroProps {
  revealed: boolean;
  onQuickView?: (garment: Garment, enableLoupe?: boolean) => void;
}

const FEATURED_HERO_IDS = [
  'starburst-hoodie-black',
  'oatmeal-crewneck-sweatshirt',
  'shirt-oxford-white',
];

export function Hero({ revealed, onQuickView }: HeroProps) {
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const { addToCart } = useCart();
  const { t } = useLanguage();

  const HERO_CAMPAIGN_SLIDES = useMemo(
    () => [
      {
        id: 'street-boxy',
        chapterLabel: t('01 · Nỉ Bông 480G', '01 · 480G Fleece'),
        title: t('Thời Trang Chuẩn Dáng Người Việt', 'Tailored For Contemporary Silhouettes'),
        sub: t(
          'Phom boxy đứng vai, lướt chọn trực tiếp trên sào inox như tại cửa hàng thật và tìm đúng cỡ theo số đo cơ thể.',
          'Browse hangers directly on our boutique racks, inspect women & men tailoring, and find your exact fit.'
        ),
        image: CAMPAIGN_MOSAIC[0].image,
        imageAlt: t('Skybox Thu Đông 26 — Nỉ bông dáng rộng 480 GSM', 'Skybox Fall/Winter 26 — 480 GSM Boxy Fleece'),
        garmentId: 'starburst-hoodie-black',
        hotspotLabel: t('Hoodie Nỉ Bông 480G · 1.850.000₫', '480G Boxy Hoodie · 1,850,000₫'),
      },
      {
        id: 'saigon-morning',
        chapterLabel: t('02 · Dạo Phố Tối Giản', '02 · Minimalist Walk'),
        title: t('Tối Giản Cho Nhịp Phố Sài Gòn', 'Minimalist Everyday Uniform'),
        sub: t(
          'Cotton thoáng nhẹ cùng bảng màu trung tính dễ phối giữa áo thun 280G, đầm midi lụa và quần palazzo cạp cao.',
          'Breathable heavyweight cottons paired with silk midi dresses, pleated skirts, and high-waisted trousers.'
        ),
        image: CAMPAIGN_MOSAIC[1].image,
        imageAlt: t('Skybox Dạo Phố Tối Giản Sài Gòn', 'Skybox Saigon Minimalist Editorial'),
        garmentId: 'oatmeal-crewneck-sweatshirt',
        hotspotLabel: t('Áo Nỉ Cổ Tròn · 1.450.000₫', 'Studio Crewneck · 1,450,000₫'),
      },
      {
        id: 'workwear-canvas',
        chapterLabel: t('03 · Áo Khoác Đa Lớp', '03 · Structured Layers'),
        title: t('Sắc Nét Trong Từng Đường Cắt', 'Architectural Line & Tailoring'),
        sub: t(
          'Áo khoác kaki dày 450G phối nhiều lớp cùng quần ống suông và giày đế đệm êm cả ngày.',
          '450G washed workwear canvas layered with relaxed wide trousers and cushioned sneakers.'
        ),
        image: CAMPAIGN_MOSAIC[2].image,
        imageAlt: t('Skybox Áo Khoác Đa Lớp Studio', 'Skybox Workwear Layers Studio'),
        garmentId: 'vespera-blazer',
        hotspotLabel: t('Áo Khoác Kaki Cổ Bẻ · 2.890.000₫', 'Workwear Jacket · 2,890,000₫'),
      },
    ],
    [t]
  );

  const HERO_TRUST_PILLS = useMemo(
    () => [
      { icon: Truck, text: t('Giao hỏa tốc 2H SG & HN', '2H Express Delivery SG & HN') },
      { icon: RefreshCw, text: t('Đổi size tận nhà 14 ngày', '14-Day Free Home Size Exchange') },
      { icon: ShieldCheck, text: t('Kiểm hàng trước thanh toán', 'Inspect Before Payment') },
      { icon: Camera, text: t('Ảnh studio & người mẫu thật 100%', '100% Real Studio & Lookbook Shots') },
    ],
    [t]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [dropIdx, setDropIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [showModelView, setShowModelView] = useState(false);
  const [quickAddedSize, setQuickAddedSize] = useState<string | null>(null);

  const featuredItems = useMemo(() => {
    const picked = FEATURED_HERO_IDS.map((id) => GARMENTS.find((g) => g.id === id)).filter(
      (g): g is Garment => Boolean(g)
    );
    return picked.length >= 3 ? picked : GARMENTS.slice(0, 3);
  }, []);

  const currentSlide = HERO_CAMPAIGN_SLIDES[slideIdx] ?? HERO_CAMPAIGN_SLIDES[0];
  const slideGarment = GARMENTS.find((g) => g.id === currentSlide.garmentId) ?? GARMENTS[0];

  const baseDrop = featuredItems[dropIdx] ?? featuredItems[0];
  const activeDrop = useMemo(
    () => resolveGarmentVariant(baseDrop, variantIdx),
    [baseDrop, variantIdx]
  );

  const heroSneaker = SNEAKERS[0];

  const dropModelPhoto =
    activeDrop.angles.find(
      (a) => a.src.includes('/models/') || a.src.includes('/model-')
    )?.src ?? activeDrop.cutout.cutoutUrl;

  const spotlightImgSrc = showModelView ? dropModelPhoto : activeDrop.cutout.cutoutUrl;
  const isSpotlightTransparentModel =
    showModelView &&
    (spotlightImgSrc.includes('/model-') ||
      (spotlightImgSrc.includes('/models/') && spotlightImgSrc.endsWith('.png')));
  const isSpotlightFullPhoto =
    showModelView &&
    !isSpotlightTransparentModel &&
    !spotlightImgSrc.startsWith('/cutouts/');

  const handleSelectDrop = (idx: number) => {
    setDropIdx(idx);
    setVariantIdx(0);
    setQuickAddedSize(null);
  };

  const handleHeroQuickAdd = (size: string) => {
    addToCart(activeDrop, size, false);
    setQuickAddedSize(size);
    window.setTimeout(() => setQuickAddedSize(null), 1500);
  };

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden bg-white pt-[68px] text-[#111111] md:pt-[80px] lg:pt-[86px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 pb-5 pt-2 sm:px-6 lg:px-8">
        {/* Asymmetric 12-Column Minimalist Streetwear Bento Grid (Side-by-side from md: 768px) */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12 lg:gap-4">
          {/* LEFT 7-8 COLS: Interactive 3-Slide Full-Color Editorial Campaign Hero */}
          <div className="group relative flex min-h-[430px] flex-col justify-between overflow-hidden rounded-3xl bg-[#18181B] p-6 text-white sm:min-h-[500px] sm:p-8 md:col-span-7 md:min-h-[540px] lg:col-span-8 lg:min-h-[570px] lg:p-10">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentSlide.id}
                src={currentSlide.image}
                alt={currentSlide.imageAlt}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0.72, scale: 1.04 }}
                animate={revealed ? { opacity: 1, scale: 1 } : { opacity: 0.72, scale: 1.04 }}
                exit={{ opacity: 0.6 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </AnimatePresence>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-[#111111]/88 via-[#111111]/40 to-[#111111]/12"
            />

            {/* Top Interactive Chapter Selector + Lookbook Link */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/20 bg-black/35 p-1 backdrop-blur-md no-scrollbar">
                {HERO_CAMPAIGN_SLIDES.map((s, idx) => {
                  const active = idx === slideIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all active:scale-95 sm:px-3 sm:text-[10.5px] ${
                        active
                          ? 'hero-cta-bright bg-white text-[#111111] shadow-xs'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {s.chapterLabel}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  onQuickView
                    ? onQuickView(slideGarment, false)
                    : navigate(`/san-pham/${slideGarment.id}`)
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#111111]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" aria-hidden="true" />
                <span>{currentSlide.hotspotLabel}</span>
                <ArrowUpRight size={13} />
              </button>
            </div>

            {/* Bottom-Left Headline & Tactile Pill Actions */}
            <div className="relative z-10 mt-auto max-w-2xl pt-10">
              <motion.h1
                key={`title-${currentSlide.id}`}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[50px]"
              >
                {currentSlide.title}
              </motion.h1>

              <p className="mt-3 max-w-lg text-sm font-normal leading-relaxed text-white/85 sm:text-[15px]">
                {currentSlide.sub}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/san-pham')}
                  className="hero-cta-bright inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#111111] shadow-md transition-all hover:bg-[#F4F4F5] active:scale-[0.97]"
                >
                  <span>{t('Mua sắm ngay', 'Shop Now')}</span>
                  <ArrowRight size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/gia-treo')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/45 bg-black/30 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-[#111111] active:scale-[0.97]"
                >
                  <span>{t('Xem giá treo cửa hàng', 'Explore Racks')}</span>
                </button>

                <Link
                  to="/lookbook"
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-semibold text-white/90 underline underline-offset-4 transition-colors hover:text-white"
                >
                  <span>{t('Gợi ý phối đồ', 'Styling Lineup')}</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT 4-5 COLS: Studio Spotlight Bento Card + Dual Utility Tiles */}
          <div className="flex flex-col gap-3.5 md:col-span-5 lg:col-span-4 lg:gap-4">
            {/* Top Bento: Studio Spotlight Card with radial lighting & 1-click quick add */}
            <div data-fly-scope className="flex flex-1 flex-col justify-between rounded-3xl border border-[#111111]/10 bg-[#F6F5F2] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#9E1B24] shadow-2xs">
                  {t('Đang được săn đón', 'Trending Now')}
                </span>

                {/* Interactive 01 / 02 / 03 Drop Switcher Pills */}
                <div className="flex items-center gap-1 rounded-full bg-white p-1 ring-1 ring-black/6">
                  {featuredItems.map((item, idx) => {
                    const active = idx === dropIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectDrop(idx)}
                        aria-label={`Xem mẫu nổi bật ${idx + 1}: ${item.name}`}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums transition-all active:scale-95 ${
                          active
                            ? 'bg-[#111111] text-white'
                            : 'text-[#6B7280] hover:text-[#111111]'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Single Unified Radial Studio Showcase Frame */}
              <div className="studio-stage relative my-3 h-[210px] overflow-hidden rounded-2xl ring-1 ring-black/5">
                <button
                  type="button"
                  onClick={() =>
                    onQuickView
                      ? onQuickView(activeDrop, false)
                      : navigate(`/san-pham/${baseDrop.id}`)
                  }
                  aria-label={`Xem nhanh ${activeDrop.name}`}
                  className="flex h-full w-full items-center justify-center transition-transform duration-300 hover:scale-[1.03]"
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={`${activeDrop.id}-${showModelView ? 'm' : 'c'}`}
                      src={spotlightImgSrc}
                      alt={activeDrop.name}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className={`h-full w-full ${
                        isSpotlightFullPhoto
                          ? 'object-cover object-top'
                          : isSpotlightTransparentModel
                          ? 'object-contain object-top p-2'
                          : 'object-contain p-4 drop-shadow-[0_14px_20px_rgba(17,17,17,0.16)]'
                      }`}
                    />
                  </AnimatePresence>
                </button>

                {/* Instant Model/Cutout Toggle Pill */}
                <button
                  type="button"
                  onClick={() => setShowModelView((v) => !v)}
                  className={`absolute right-2.5 top-2.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition-all active:scale-95 ${
                    showModelView
                      ? 'border-[#111111] bg-[#111111] text-white dark:border-white dark:bg-white dark:text-[#111111]'
                      : 'border-[#111111]/12 bg-white/90 text-[#111111] hover:bg-[#111111] hover:text-white dark:border-white/15 dark:bg-[#16161C]/90 dark:text-white dark:hover:bg-white dark:hover:text-[#111111]'
                  }`}
                >
                  {showModelView ? 'Ảnh sản phẩm' : 'Ảnh mẫu mặc'}
                </button>

                {activeDrop.weight && (
                  <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#52525B] ring-1 ring-black/5 dark:bg-[#16161C]/90 dark:text-[#D4D4D8] dark:ring-white/15">
                    {activeDrop.weight}
                  </span>
                )}
              </div>

              {/* Full Untruncated Title + Color Dots + 1-Click Quick-Add Size Bar */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/san-pham/${baseDrop.id}`}
                      className="line-clamp-2 font-display text-[15px] font-bold leading-snug text-[#111111] transition-colors hover:text-[#9E1B24]"
                    >
                      {activeDrop.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] font-medium text-[#6B7280]">
                      {activeDrop.colorway}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-sm font-bold tabular-nums text-[#111111]">
                    {formatVND(activeDrop.price)}
                  </p>
                </div>

                {/* Live Color Swatches + Quick-Add Size Row */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#111111]/8 pt-3">
                  {baseDrop.colorVariants && baseDrop.colorVariants.length > 1 ? (
                    <div className="flex items-center gap-1.5" role="group" aria-label="Chọn màu">
                      {baseDrop.colorVariants.map((cv, idx) => (
                        <button
                          key={cv.name}
                          type="button"
                          onClick={() => setVariantIdx(idx)}
                          title={cv.name}
                          aria-label={`Chọn màu ${cv.name}`}
                          className={`flex h-4 w-4 items-center justify-center rounded-full border transition-transform active:scale-90 ${
                            variantIdx === idx
                              ? 'scale-110 border-[#111111] ring-1 ring-[#111111] ring-offset-1'
                              : 'border-[#111111]/20 hover:scale-110'
                          }`}
                        >
                          <span
                            className="block h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cv.hex }}
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[10.5px] font-medium text-[#6B7280]">Thêm nhanh:</span>
                  )}

                  <div className="flex items-center gap-1">
                    {quickAddedSize ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-1 text-[10.5px] font-bold text-white">
                        <Check size={11} /> Đã thêm {quickAddedSize}
                      </span>
                    ) : (
                      activeDrop.sizes.slice(0, 4).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleHeroQuickAdd(size)}
                          className="rounded-lg border border-[#111111]/12 bg-white px-2 py-1 text-[10.5px] font-bold text-[#111111] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-white active:scale-95"
                        >
                          {size}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Dual Mini Bento Utility Tiles */}
            <div className="grid grid-cols-2 gap-3.5 lg:gap-4">
              <Link
                to="/chon-theo-dang"
                className="group flex flex-col justify-between rounded-3xl bg-[#111111] p-4 text-white transition-all hover:bg-[#1F1F23] active:scale-[0.98] dark:bg-[#18181F] dark:text-white dark:ring-1 dark:ring-white/12"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/12">
                    <Ruler size={15} />
                  </span>
                  <ArrowUpRight
                    size={15}
                    className="text-white/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </div>
                <div className="mt-4">
                  <p className="font-display text-sm font-bold leading-snug">
                    {t('Đo dáng chuẩn size', 'Body Fit Advisor')}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/65">
                    {t('Bụng · Eo · Cỡ chân', 'Chest · Waist · Foot')}
                  </p>
                </div>
              </Link>

              <Link
                to="/giay"
                className="group flex flex-col justify-between rounded-3xl border border-[#111111]/10 bg-[#F6F5F2] p-4 text-[#111111] transition-all hover:bg-[#ECEAE4] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <img
                    src={heroSneaker.cutoutUrl}
                    alt={heroSneaker.name}
                    className="h-9 w-auto -rotate-6 object-contain drop-shadow-sm transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-105"
                  />
                  <ArrowUpRight
                    size={15}
                    className="text-[#6B7280] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#111111]"
                  />
                </div>
                <div className="mt-4">
                  <p className="font-display text-sm font-bold leading-snug">
                    {t('Giày Thể Thao', 'Sneakers')}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    {SNEAKERS.length} {t('mẫu giới hạn', 'limited silhouettes')}
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Calm Trust & Service Pill Strip (2x2 on 640-1023px, 4-col on desktop) */}
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_TRUST_PILLS.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2.5 rounded-2xl border border-[#111111]/8 bg-[#FAFAFA] px-3.5 py-2.5 text-xs font-medium text-[#111111]"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#111111] ring-1 ring-black/8">
                <Icon size={12} />
              </span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
