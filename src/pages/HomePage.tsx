import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  GARMENTS,
  STORY_PLATES,
  CAMPAIGN_MOSAIC,
} from '../data/atelierData';
import { Garment } from '../types/atelier';
import { Hero } from '../components/sections/Hero';
import { RackPage } from './RackPage';
import { LookbookPage } from './LookbookPage';
import { ShoeArcPage } from './ShoeArcPage';
import { ProductCard } from '../components/ui/ProductCard';
import { SplitTextReveal } from '../components/motion/SplitTextReveal';
import { useLanguage } from '../context/LanguageContext';

interface HomePageProps {
  heroRevealed?: boolean;
  onQuickView: (garment: Garment, enableLoupe?: boolean) => void;
}

const HOME_TABS = [
  { id: 'hot', label: 'Mới lên kệ', filter: (g: Garment) => g.inRack || g.inBottomRack || g.rackGroup === 'so-mi' },
  {
    id: 'shirt',
    label: 'Áo sơ mi',
    filter: (g: Garment) => g.category === 'Áo sơ mi',
  },
  {
    id: 'sweat',
    label: 'Áo thun & Nỉ',
    filter: (g: Garment) => g.category === 'Áo thun & Nỉ',
  },
  {
    id: 'jacket',
    label: 'Áo khoác & Len',
    filter: (g: Garment) => g.category === 'Áo khoác',
  },
  {
    id: 'pants',
    label: 'Quần dài & Short',
    filter: (g: Garment) => g.category === 'Quần dài & Short',
  },
  {
    id: 'acc',
    label: 'Váy & Phụ kiện',
    filter: (g: Garment) => g.category === 'Váy & Phụ kiện',
  },
];

const DISCOVER_ITEMS = [
  {
    title: 'Nỉ Bông 480 GSM — Phom Boxy',
    subtitle: 'Áo khoác & Hoodie đứng phom',
    image: CAMPAIGN_MOSAIC[0].image,
    to: '/san-pham?danh-muc=' + encodeURIComponent('Áo khoác'),
  },
  {
    title: 'Gợi Ý Phối Đồ Thu Đông',
    subtitle: 'Chọn nhanh Áo, Quần và Giày đồng bộ',
    image: CAMPAIGN_MOSAIC[1].image,
    to: '/lookbook',
  },
  {
    title: 'Không Gian Trưng Bày Cáp',
    subtitle: 'Xem từng thiết kế trên dây treo',
    image: CAMPAIGN_MOSAIC[3].image,
    to: '/day-phoi',
  },
  {
    title: 'Không Gian Flagship Sài Gòn & Hà Nội',
    subtitle: 'Đặt lịch thử đồ & tư vấn riêng',
    image: STORY_PLATES[2].image,
    to: '/ve-skybox',
  },
];

export function HomePage({ heroRevealed = true, onQuickView }: HomePageProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('hot');
  const [preferModelView, setPreferModelView] = useState(false);

  const currentTabObj = HOME_TABS.find((t) => t.id === activeTab) ?? HOME_TABS[0];
  const tabProducts = GARMENTS.filter(currentTabObj.filter).slice(0, 8);

  return (
    <div className="bg-[#FFFFFF] text-[#111111]">
      {/* 01. ASYMMETRIC BENTO HERO (Minimalist Streetwear Hiện Đại) */}
      <Hero revealed={heroRevealed} onQuickView={onQuickView} />

      {/* 02. INTERACTIVE FEATURED RACK (1 active shelf at a time + full-rack link) */}
      <div id="interactive-rack" className="scroll-mt-[84px] border-t border-[#111111]/8">
        <RackPage onQuickView={onQuickView} embedded={true} />
      </div>

      {/* 03. CURATED MERCHANDISING GRID WITH ON-MODEL HOVER AUTO-PLAY */}
      <section className="mx-auto max-w-[1440px] border-t border-[#111111]/10 px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 pb-2 lg:flex-row lg:items-end">
          <div className="flex flex-wrap items-end justify-between gap-3 lg:block">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9E1B24]">
                {t('Bộ sưu tập Thu Đông 2026', 'Fall / Winter 2026 Collection')}
              </p>
              <SplitTextReveal
                as="h2"
                className="mt-1 font-display text-2xl font-bold text-[#111111] sm:text-3xl"
                lines={[<span key="c1">{t('Thiết kế mới lên kệ', 'Fresh Off The Rack')}</span>]}
              />
            </div>

            {/* 1-Click Switch: Ảnh sản phẩm vs Ảnh mẫu mặc */}
            <div
              role="group"
              aria-label="Chế độ xem ảnh lưới sản phẩm"
              className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#F4F4F5] p-1"
            >
              <button
                type="button"
                onClick={() => setPreferModelView(false)}
                className={`inline-flex items-center rounded-full px-3.5 py-1 text-[11px] font-semibold transition-all active:scale-95 ${
                  !preferModelView
                    ? 'bg-[#111111] text-white shadow-2xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                <span>Ảnh sản phẩm</span>
              </button>
              <button
                type="button"
                onClick={() => setPreferModelView(true)}
                className={`inline-flex items-center rounded-full px-3.5 py-1 text-[11px] font-semibold transition-all active:scale-95 ${
                  preferModelView
                    ? 'bg-[#111111] text-white shadow-2xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                <span>Ảnh mẫu mặc</span>
              </button>
            </div>
          </div>

          {/* Tactile Pill Category Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-full bg-[#F4F4F5] p-1">
            {HOME_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-transform active:scale-95 sm:text-[13px]"
                >
                  {active && (
                    <motion.span
                      layoutId="homeShowcasePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#111111] shadow-xs dark:bg-[#F4F4F5]"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors ${
                      active
                        ? 'font-semibold text-white dark:text-[#111111]'
                        : 'text-[#52525B] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4 lg:gap-y-14"
        >
          <AnimatePresence mode="popLayout">
            {tabProducts.map((g) => (
              <ProductCard
                key={g.id}
                garment={g}
                onQuickView={onQuickView}
                preferModelView={preferModelView}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-12 flex justify-center">
          <Link
            to="/san-pham"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#111111] px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
          >
            <span>Xem toàn bộ {GARMENTS.length} thiết kế</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* 04. SCROLL-PINNED 3D SNEAKER ARC */}
      <ShoeArcPage embedded={true} />

      {/* 05. 3D DIAGONAL MODEL LINEUP — "THỬ CẢ CÂY ĐỒ." */}
      <LookbookPage onSelectGarment={onQuickView} embedded={true} />

      {/* 06. COMPACT EDITORIAL & STYLE EXPLORER */}
      <section className="mx-auto max-w-[1440px] border-t border-[#111111]/10 px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6B7280]">
              Skybox Studio
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#111111] sm:text-3xl">
              Khám phá không gian &amp; phong cách
            </h2>
          </div>
          <Link
            to="/ve-skybox"
            className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
          >
            <span>Cửa hàng Skybox</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {DISCOVER_ITEMS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group flex flex-col rounded-2xl transition-transform active:scale-[0.98]"
            >
              <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#F5F5F4] ring-1 ring-black/[0.04]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <span className="block truncate text-xs font-bold text-[#111111] sm:text-sm">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[#6B7280]">
                    {item.subtitle}
                  </span>
                </div>
                <ArrowRight
                  size={14}
                  className="mt-0.5 shrink-0 text-[#6B6B6A] transition-transform group-hover:translate-x-1 group-hover:text-[#111111]"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
