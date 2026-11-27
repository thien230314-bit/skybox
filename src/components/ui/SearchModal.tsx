import { useEffect, useRef, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowUpRight, Sparkles, ShoppingBag } from 'lucide-react';
import { GARMENTS, SNEAKERS, formatVND } from '../../data/atelierData';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useModalScrollLock } from '../../hooks/useLenis';
import { localizeCatalogText } from '../../utils/catalogI18n';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TRENDING_TAGS = [
  'Hoodie Solar Star',
  'SAIGON 26',
  'Cardigan Len',
  'Luka 05',
  'Kem Yến Mạch',
  'Workwear Zip',
];

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { lang, t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');

  useModalScrollLock(isOpen, dialogRef);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const garmentMatches = GARMENTS.filter((g) =>
      !q
        ? g.inRack
        : `${g.name} ${g.subtitle} ${g.colorway} ${g.category} ${g.code}`
            .toLowerCase()
            .includes(q)
    ).slice(0, 5);

    const sneakerMatches = SNEAKERS.filter((s) =>
      !q
        ? true
        : `${s.name} ${s.subtitle} ${s.colorway} ${s.code}`.toLowerCase().includes(q)
    ).slice(0, 3);

    return { garments: garmentMatches, sneakers: sneakerMatches };
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm nhanh sản phẩm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-start justify-center overscroll-contain bg-[#111111]/55 p-4 pt-16 backdrop-blur-sm sm:pt-22"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#111111]/12 bg-[#FFFFFF] shadow-2xl"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 border-b border-[#111111]/12 px-5 py-4">
              <Search size={18} className="shrink-0 text-[#9E1B24]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Tìm áo hoodie, sweater Saigon, cardigan, giày sneaker...', 'Search hoodies, sweaters, cardigans, sneakers...')}
                className="w-full bg-transparent text-sm font-medium text-[#111111] placeholder:text-[#6B6B6A] focus:outline-none sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-full p-1 text-[#6B6B6A] hover:text-[#111111]"
                >
                  <X size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#111111]/15 px-3 py-1 text-[11px] font-semibold text-[#6B6B6A] hover:bg-[#111111] hover:text-[#FFFFFF]"
              >
                ESC
              </button>
            </div>

            {/* Trending Quick Tags */}
            <div className="flex flex-wrap items-center gap-2 border-b border-[#111111]/10 bg-[#F5F5F4]/60 px-5 py-3">
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#9E1B24]">
                <Sparkles size={12} />
                {t('Xu hướng:', 'Trending:')}
              </span>
              {TRENDING_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setQuery(tag)}
                  className="rounded-full border border-[#111111]/15 bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div
              data-lenis-prevent
              data-modal-scroll
              className="max-h-[62vh] overflow-y-auto overscroll-contain p-5"
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                {/* Left 7 cols: Garments */}
                <div className="md:col-span-7">
                  <p className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                    {t(`TRANG PHỤC (${results.garments.length})`, `APPAREL (${results.garments.length})`)}
                  </p>
                  <div className="space-y-2.5">
                    {results.garments.map((g) => (
                      <div
                        key={g.id}
                        data-fly-scope
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#111111]/10 bg-[#FFFFFF] p-2.5 transition-colors hover:border-[#111111]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate(`/san-pham/${g.id}`);
                          }}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5F5F4] p-1">
                            <img
                              src={g.cutout.cutoutUrl}
                              alt={g.name}
                              className="max-h-full w-auto object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#111111]">
                              {localizeCatalogText(g.name, lang)}
                            </p>
                            <p className="truncate text-xs text-[#6B6B6A]">
                              {localizeCatalogText(g.colorway, lang)} · {formatVND(g.price)}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(g, g.sizes[1] ?? g.sizes[0], false);
                            onClose();
                          }}
                          title="Thêm nhanh vào giỏ"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                        >
                          <ShoppingBag size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right 5 cols: Sneakers */}
                <div className="md:col-span-5">
                  <p className="mb-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                    {t(`GIÀY SNEAKER (${results.sneakers.length})`, `SNEAKERS (${results.sneakers.length})`)}
                  </p>
                  <div className="space-y-2.5">
                    {results.sneakers.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate('/giay');
                        }}
                        className="flex w-full items-center gap-3 rounded-2xl border border-[#111111]/10 bg-[#FFFFFF] p-2.5 text-left transition-colors hover:border-[#111111]"
                      >
                        <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5F5F4] p-1">
                          <img
                            src={s.cutoutUrl}
                            alt={s.name}
                            className="max-h-full w-auto object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-[#111111]">{s.name}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[#9E1B24]">
                            {formatVND(s.price)}
                          </p>
                        </div>
                        <ArrowUpRight size={14} className="shrink-0 text-[#6B6B6A]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="flex items-center justify-between border-t border-[#111111]/10 bg-[#F5F5F4]/50 px-5 py-3 text-xs">
              <span className="text-[#6B6B6A]">
                {t('Giao hỏa tốc 2H nội thành Sài Gòn & Hà Nội', '2H Express Delivery in HCMC & Hanoi')}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/san-pham${query ? `?tim=${encodeURIComponent(query)}` : ''}`);
                }}
                className="font-semibold text-[#111111] underline underline-offset-4 hover:text-[#9E1B24]"
              >
                {t('Xem tất cả trong Cửa Hàng →', 'View all in Store →')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
