import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Ruler, ChevronDown, Camera, Shirt, LayoutGrid, Grid3X3 } from 'lucide-react';
import { GARMENTS } from '../data/atelierData';
import { Category, Garment } from '../types/atelier';
import { ProductCard } from '../components/ui/ProductCard';
import {
  EditorialTabs,
  EditorialTabsList,
  EditorialTabsTrigger,
} from '../components/ui/kit/EditorialTabs';
import {
  EditorialSheet,
  EditorialSheetClose,
  EditorialSheetContent,
  EditorialSheetTrigger,
} from '../components/ui/kit/EditorialSheet';
import { EditorialSwitch } from '../components/ui/kit/EditorialSwitch';
import {
  loadSavedBodyProfile,
  matchProductsToBody,
  recommendTopSize,
} from '../data/bodyFitData';

const CATEGORIES: Category[] = [
  'Tất cả',
  'Áo sơ mi',
  'Áo thun & Nỉ',
  'Áo khoác',
  'Quần dài & Short',
  'Váy & Phụ kiện',
];

const COLOR_FILTERS = [
  { id: 'ALL', label: 'Mọi màu', match: () => true },
  { id: 'black', label: 'Đen', hex: '#18181A', match: (s: string) => s.includes('đen') || s.includes('nocturne') },
  { id: 'cream', label: 'Trắng / Kem', hex: '#E5DFD2', match: (s: string) => s.includes('kem') || s.includes('trắng') || s.includes('be') },
  { id: 'grey', label: 'Xám / Ghi', hex: '#7A8188', match: (s: string) => s.includes('xám') || s.includes('ghi') },
  { id: 'navy', label: 'Xanh Navy / Chàm', hex: '#283C5A', match: (s: string) => s.includes('navy') || s.includes('chàm') || s.includes('xanh băng') },
  { id: 'olive', label: 'Xanh Rêu', hex: '#485844', match: (s: string) => s.includes('rêu') || s.includes('forest') || s.includes('olive') },
  { id: 'brown', label: 'Nâu / Đỏ Cherry', hex: '#6C322A', match: (s: string) => s.includes('nâu') || s.includes('đỏ') || s.includes('cherry') },
];

const PRICE_FILTERS = [
  { id: 'ALL', label: 'Mọi tầm giá' },
  { id: 'under-1.5', label: 'Dưới 1.500.000₫' },
  { id: '1.5-2.5', label: '1.500.000₫ – 2.500.000₫' },
  { id: 'over-2.5', label: 'Trên 2.500.000₫' },
];

const SIZE_FILTERS = ['ALL', 'S', 'M', 'L', 'XL', '28', '30', '32'];

const MOOD_FILTERS = [
  { id: 'ALL', label: 'Tất cả dịp mặc' },
  {
    id: 'work',
    label: 'Đi làm gọn gàng',
    match: (g: Garment) =>
      g.category === 'Áo sơ mi' || g.id.includes('trouser') || g.id.includes('chino'),
  },
  {
    id: 'coffee',
    label: 'Cà phê cuối tuần',
    match: (g: Garment) =>
      g.category === 'Áo thun & Nỉ' || g.id.includes('denim') || g.id.includes('cardigan'),
  },
  {
    id: 'cool',
    label: 'Trời se lạnh 480G',
    match: (g: Garment) =>
      g.weight.includes('4') || g.category === 'Áo khoác' || g.name.toLowerCase().includes('hoodie'),
  },
  {
    id: 'summer',
    label: 'Mặc mát dạo phố',
    match: (g: Garment) =>
      g.rackGroup === 'quan-short' || g.name.toLowerCase().includes('linen') || g.name.toLowerCase().includes('đũi'),
  },
];

const INITIAL_VISIBLE = 8;

type SortOption = 'moi-nhat' | 'gia-tang' | 'gia-giam';

interface ShopPageProps {
  onQuickView: (garment: Garment) => void;
}

export function ShopPage({ onQuickView }: ShopPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [preferModelView, setPreferModelView] = useState(false);
  const [gridCols, setGridCols] = useState<3 | 4>(4);

  const rawCat = searchParams.get('danh-muc') as Category | null;
  const activeCategory: Category =
    rawCat && CATEGORIES.includes(rawCat) ? rawCat : 'Tất cả';

  const activeColor = searchParams.get('mau') || 'ALL';
  const activePrice = searchParams.get('gia') || 'ALL';
  const activeSize = searchParams.get('size') || 'ALL';
  const activeMood = searchParams.get('dip') || 'ALL';
  const sortBy = (searchParams.get('sap-xep') as SortOption) || 'moi-nhat';
  const query = searchParams.get('tim') || '';
  const bodyFitFilter = searchParams.get('theo-dang') === '1';

  const recentViewed = useMemo(() => {
    try {
      const raw = localStorage.getItem('aurelia-recent-ids');
      const ids: string[] = raw ? JSON.parse(raw) : [];
      return ids
        .map((id) => GARMENTS.find((g) => g.id === id))
        .filter((g): g is Garment => Boolean(g))
        .slice(0, 4);
    } catch {
      return [];
    }
  }, []);

  const savedProfile = useMemo(() => loadSavedBodyProfile(), []);
  const bodyMatchedIds = useMemo(() => {
    if (!savedProfile) return new Set<string>();
    const matched = matchProductsToBody(savedProfile);
    return new Set([
      ...matched.tops.filter((t) => t.matchScore >= 90).map((t) => t.id),
      ...matched.bottoms.filter((b) => b.matchScore >= 90).map((b) => b.id),
    ]);
  }, [savedProfile]);
  const topRec = useMemo(
    () => (savedProfile ? recommendTopSize(savedProfile) : null),
    [savedProfile]
  );

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'Tất cả' || v === 'ALL' || v === 'moi-nhat') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    next.delete('trang');
    setSearchParams(next);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const colorRule = COLOR_FILTERS.find((c) => c.id === activeColor);

    const moodRule = MOOD_FILTERS.find((m) => m.id === activeMood && 'match' in m);

    let list = GARMENTS.filter((item) => {
      if (activeCategory !== 'Tất cả' && item.category !== activeCategory) return false;
      if (moodRule && 'match' in moodRule && moodRule.match && !moodRule.match(item)) return false;
      if (bodyFitFilter && savedProfile && bodyMatchedIds.size > 0 && !bodyMatchedIds.has(item.id)) {
        return false;
      }
      if (activeColor !== 'ALL' && colorRule) {
        const allColors = [item.colorway, ...(item.colorVariants?.map((v) => v.name) ?? [])]
          .join(' ')
          .toLowerCase();
        if (!colorRule.match(allColors)) return false;
      }
      if (activePrice === 'under-1.5' && item.price >= 1500000) return false;
      if (activePrice === '1.5-2.5' && (item.price < 1500000 || item.price > 2500000)) return false;
      if (activePrice === 'over-2.5' && item.price <= 2500000) return false;
      if (activeSize !== 'ALL' && !item.sizes.includes(activeSize)) return false;

      if (q) {
        const hay = `${item.name} ${item.subtitle} ${item.colorway} ${item.composition} ${item.category} ${
          item.colorVariants?.map((v) => v.name).join(' ') ?? ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'gia-tang') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'gia-giam') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [
    activeCategory,
    activeColor,
    activePrice,
    activeSize,
    activeMood,
    bodyFitFilter,
    savedProfile,
    bodyMatchedIds,
    query,
    sortBy,
  ]);

  const displayedItems = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );
  const remaining = Math.max(0, filtered.length - displayedItems.length);

  const activeFilterCount =
    (activeColor !== 'ALL' ? 1 : 0) +
    (activePrice !== 'ALL' ? 1 : 0) +
    (activeSize !== 'ALL' ? 1 : 0) +
    (sortBy !== 'moi-nhat' ? 1 : 0) +
    (bodyFitFilter ? 1 : 0);

  return (
    <div className="min-h-screen bg-white pb-20 pt-[68px] text-[#111111] md:pt-[86px]">
      <div className="mx-auto max-w-[1440px] px-5 pt-7 md:px-8 md:pt-9">
        {/* Clean Store Header */}
        <div className="flex flex-col justify-between gap-4 pb-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#111111] sm:text-3xl">
              Tất cả sản phẩm
            </h1>
            <p className="mt-1 text-xs text-[#6B7280] sm:text-sm">
              Bộ sưu tập Thu Đông 2026 · {filtered.length} mẫu thiết kế · Chọn chấm màu trực tiếp trên thẻ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-[13px]">
            {savedProfile && topRec && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#111111]">
                <EditorialSwitch
                  checked={bodyFitFilter}
                  onCheckedChange={(checked) => updateParam({ 'theo-dang': checked ? '1' : null })}
                  aria-label="Lọc đồ hợp dáng bạn"
                />
                <span className="font-medium">Hợp dáng ({topRec.size})</span>
              </label>
            )}
            <Link
              to="/chon-theo-dang"
              className="inline-flex items-center gap-1.5 font-semibold text-[#111111] underline underline-offset-4 transition-colors hover:text-[#9E1B24]"
            >
              <Ruler size={14} strokeWidth={1.6} />
              <span>{savedProfile ? 'Chỉnh số đo cơ thể' : 'Tìm đồ theo số đo cơ thể'}</span>
            </Link>
          </div>
        </div>

        {/* Single Toolbar: Categories + Search + Nike/Adidas-style Filter Sheet */}
        <div className="flex flex-col justify-between gap-3 border-y border-[#111111]/10 py-2 lg:flex-row lg:items-center">
          <EditorialTabs
            value={activeCategory}
            onValueChange={(val) => updateParam({ 'danh-muc': val })}
            className="w-full lg:w-auto"
          >
            <EditorialTabsList className="border-b-0">
              {CATEGORIES.map((category) => (
                <EditorialTabsTrigger key={category} value={category}>
                  {category}
                </EditorialTabsTrigger>
              ))}
            </EditorialTabsList>
          </EditorialTabs>

          <div className="flex items-center gap-2.5 pb-1.5 lg:pb-0">
            <div className="relative flex-1 sm:w-56 sm:flex-initial">
              <Search
                size={14}
                strokeWidth={1.6}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6B7280]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => updateParam({ tim: e.target.value || null })}
                placeholder="Tìm áo thun, quần kaki, hoodie..."
                aria-label="Tìm kiếm sản phẩm"
                className="w-full rounded-full border border-[#111111]/15 bg-white py-2 pl-8 pr-8 text-xs text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateParam({ tim: null })}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <EditorialSheet>
              <EditorialSheetTrigger asChild>
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#111111]/15 bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
                >
                  <SlidersHorizontal size={13} strokeWidth={1.6} />
                  <span>Bộ lọc</span>
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#111111] text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </EditorialSheetTrigger>

              <EditorialSheetContent title="Bộ lọc sản phẩm">
                <div className="space-y-6 text-xs">
                  {/* Sort Order */}
                  <div>
                    <p className="mb-2.5 font-semibold text-[#111111]">Sắp xếp theo</p>
                    <div className="space-y-1.5">
                      {[
                        { value: 'moi-nhat', label: 'Mới nhất (Mặc định)' },
                        { value: 'gia-tang', label: 'Giá: Thấp đến Cao' },
                        { value: 'gia-giam', label: 'Giá: Cao đến Thấp' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateParam({ 'sap-xep': opt.value })}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                            sortBy === opt.value
                              ? 'border-[#111111] bg-[#111111] font-semibold text-white'
                              : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Swatch Filter */}
                  <div>
                    <p className="mb-2.5 font-semibold text-[#111111]">Màu sắc</p>
                    <div className="flex flex-wrap gap-2">
                      {COLOR_FILTERS.map((c) => {
                        const active = activeColor === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => updateParam({ mau: c.id })}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition-colors ${
                              active
                                ? 'border-[#111111] bg-[#111111] text-white'
                                : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                            }`}
                          >
                            {c.hex && (
                              <span
                                className="h-3 w-3 rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex }}
                              />
                            )}
                            <span>{c.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Price Range Filter */}
                  <div>
                    <p className="mb-2.5 font-semibold text-[#111111]">Khoảng giá</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PRICE_FILTERS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => updateParam({ gia: p.id })}
                          className={`rounded-xl border px-2.5 py-2 text-center font-medium transition-colors ${
                            activePrice === p.id
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size Availability Filter */}
                  <div>
                    <p className="mb-2.5 font-semibold text-[#111111]">Kích cỡ còn hàng</p>
                    <div className="flex flex-wrap gap-1.5">
                      {SIZE_FILTERS.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => updateParam({ size: sz })}
                          className={`min-w-[40px] rounded-xl border px-2.5 py-1.5 text-center font-medium transition-colors ${
                            activeSize === sz
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[#111111]/15 text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          {sz === 'ALL' ? 'Tất cả' : sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Body Fit Sync */}
                  <div className="border-t border-[#111111]/10 pt-4">
                    <p className="mb-2 font-semibold text-[#111111]">Theo số đo cơ thể</p>
                    {savedProfile && topRec ? (
                      <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#111111]/15 p-3">
                        <span className="font-medium">
                          Chỉ hiện đồ hợp dáng ({topRec.size})
                        </span>
                        <EditorialSwitch
                          checked={bodyFitFilter}
                          onCheckedChange={(checked) =>
                            updateParam({ 'theo-dang': checked ? '1' : null })
                          }
                        />
                      </label>
                    ) : (
                      <p className="text-[#6B7280]">
                        Đo nhanh vòng bụng, eo và chân để chọn size chính xác.
                      </p>
                    )}

                    <EditorialSheetClose asChild>
                      <Link
                        to="/chon-theo-dang"
                        className="mt-2.5 block w-full rounded-md border border-[#111111] py-2 text-center font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                      >
                        Mở bảng chọn theo dáng →
                      </Link>
                    </EditorialSheetClose>
                  </div>

                  <div className="flex gap-2 border-t border-[#111111]/10 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchParams({});
                        setVisibleCount(INITIAL_VISIBLE);
                      }}
                      className="flex-1 rounded-md border border-[#111111]/20 py-2.5 font-medium text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
                    >
                      Đặt lại
                    </button>
                    <EditorialSheetClose asChild>
                      <button
                        type="button"
                        className="flex-1 rounded-full bg-[#111111] py-2.5 font-semibold text-white hover:bg-[#9E1B24]"
                      >
                        Xem {filtered.length} mẫu
                      </button>
                    </EditorialSheetClose>
                  </div>
                </div>
              </EditorialSheetContent>
            </EditorialSheet>
          </div>
        </div>

        {/* Interactive Mood / Occasion Quick Filter Bar + View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[#6B7280]">Gợi ý theo dịp:</span>
            {MOOD_FILTERS.map((mood) => {
              const active = activeMood === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => updateParam({ dip: mood.id })}
                  className={`rounded-full border px-3.5 py-1 text-xs transition-all active:scale-95 ${
                    active
                      ? 'border-[#111111] bg-[#111111] font-semibold text-white'
                      : 'border-[#111111]/12 bg-[#FAFAFA] font-medium text-[#52525B] hover:border-[#111111] hover:text-[#111111]'
                  }`}
                >
                  {mood.label}
                </button>
              );
            })}
          </div>

          {/* 1-Click Ảnh sản phẩm <-> Ảnh mẫu mặc + Grid 3/4 Cols Switcher */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Chế độ xem ảnh"
              className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F5] p-1"
            >
              <button
                type="button"
                onClick={() => setPreferModelView(false)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all active:scale-95 ${
                  !preferModelView
                    ? 'bg-[#111111] text-white shadow-2xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                <Shirt size={12} />
                <span>Ảnh sản phẩm</span>
              </button>
              <button
                type="button"
                onClick={() => setPreferModelView(true)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all active:scale-95 ${
                  preferModelView
                    ? 'bg-[#111111] text-white shadow-2xs'
                    : 'text-[#52525B] hover:text-[#111111]'
                }`}
              >
                <Camera size={12} />
                <span>Ảnh mẫu mặc</span>
              </button>
            </div>

            <div className="hidden items-center gap-1 rounded-full bg-[#F4F4F5] p-1 lg:inline-flex">
              <button
                type="button"
                onClick={() => setGridCols(3)}
                aria-label="Lưới 3 cột"
                title="Xem lưới 3 cột lớn"
                className={`rounded-full p-1.5 transition-all active:scale-95 ${
                  gridCols === 3 ? 'bg-[#111111] text-white' : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                <Grid3X3 size={13} />
              </button>
              <button
                type="button"
                onClick={() => setGridCols(4)}
                aria-label="Lưới 4 cột"
                title="Xem lưới 4 cột chuẩn"
                className={`rounded-full p-1.5 transition-all active:scale-95 ${
                  gridCols === 4 ? 'bg-[#111111] text-white' : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                <LayoutGrid size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Storefront Product Grid */}
        <div className="pt-6">
          {displayedItems.length === 0 ? (
            <div className="my-12 rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] py-16 text-center">
              <h2 className="font-display text-xl font-bold text-[#111111]">
                Chưa tìm thấy sản phẩm phù hợp
              </h2>
              <p className="mt-1.5 text-sm text-[#6B7280]">
                Thử xóa bộ lọc hoặc tìm bằng từ khóa khác nhé.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchParams({});
                  setVisibleCount(INITIAL_VISIBLE);
                }}
                className="mt-5 rounded-full bg-[#111111] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#9E1B24]"
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className={`grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-6 lg:gap-y-12 ${
                gridCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              <AnimatePresence mode="popLayout">
                {displayedItems.map((garment) => (
                  <ProductCard
                    key={garment.id}
                    garment={garment}
                    onQuickView={onQuickView}
                    preferModelView={preferModelView}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Clean Vietnamese Load-More Control */}
        {filtered.length > 0 && (
          <div className="mt-12 flex flex-col items-center justify-center gap-3 border-t border-[#111111]/10 pt-8">
            <p className="text-xs text-[#6B7280] tabular-nums">
              Đang hiển thị {displayedItems.length} / {filtered.length} sản phẩm
            </p>
            {remaining > 0 ? (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 8)}
                className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-white px-7 py-2.5 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
              >
                <span>Xem thêm {Math.min(8, remaining)} sản phẩm (còn {remaining})</span>
                <ChevronDown size={15} />
              </button>
            ) : (
              filtered.length > INITIAL_VISIBLE && (
                <button
                  type="button"
                  onClick={() => {
                    setVisibleCount(INITIAL_VISIBLE);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-medium text-[#6B7280] underline underline-offset-4 hover:text-[#111111]"
                >
                  Thu gọn danh sách
                </button>
              )
            )}
          </div>
        )}
        {/* Recently Viewed Compact Shelf */}
        {recentViewed.length > 0 && (
          <div className="mt-14 rounded-3xl border border-[#111111]/10 bg-[#FAFAFA] p-5 sm:p-6">
            <p className="text-xs font-bold text-[#111111]">Sản phẩm bạn vừa xem gần đây</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {recentViewed.map((item) => (
                <Link
                  key={item.id}
                  to={`/san-pham/${item.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#111111]/10 bg-white p-2.5 transition-colors hover:border-[#111111]"
                >
                  <img
                    src={item.cutout.cutoutUrl}
                    alt={item.name}
                    className="h-14 w-11 shrink-0 rounded-xl bg-[#F5F5F4] object-contain p-1"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#111111]">{item.name}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#6B7280]">
                      {item.colorway}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
