import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { useModalScrollLock } from '../../hooks/useLenis';
import { GARMENTS, SNEAKERS, formatVND } from '../../data/atelierData';
import { sneakerToGarment } from '../../data/bodyFitData';
import { Garment } from '../../types/atelier';
import { localizeGarment } from '../../utils/catalogI18n';

export function WishlistDrawer() {
  const { wishlistIds, getWishedSize, updateWishlistSize, isOpen, closeWishlist, toggleWishlist } =
    useWishlist();
  const { addToCart, openCart } = useCart();
  const { lang, t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});
  useModalScrollLock(isOpen, dialogRef);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWishlist();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeWishlist]);

  const sneakerIdSet = new Set(SNEAKERS.map((s) => s.id));
  const itemLookup = new Map<string, Garment>();
  GARMENTS.forEach((g) => itemLookup.set(g.id, g));
  SNEAKERS.forEach((s) => itemLookup.set(s.id, sneakerToGarment(s)));

  // Keep most recently added wishlist entries at the top so newly saved items/sneakers appear immediately
  const items = [...wishlistIds]
    .reverse()
    .map((id) => itemLookup.get(id))
    .filter((g): g is Garment => Boolean(g));

  const handleMoveAllToCart = () => {
    items.forEach((g, idx) => {
      const savedSize = getWishedSize(g.id) ?? (g.sizes.includes('L') ? 'L' : g.sizes[0]);
      addToCart(g, savedSize, false, rowRefs.current[g.id] ?? null, idx * 120);
    });
    window.setTimeout(() => {
      closeWishlist();
    }, 180);
    window.setTimeout(() => {
      openCart();
    }, Math.min(1450, 960 + items.length * 100));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('Danh sách yêu thích', 'Wishlist')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeWishlist}
          className="fixed inset-0 z-[95] flex justify-end overscroll-contain bg-[#111111]/45 backdrop-blur-[3px]"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col rounded-l-3xl border-l border-[#111111]/12 bg-[#FFFFFF] text-[#111111] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#111111]/12 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <Heart size={18} className="fill-[#9E1B24] text-[#9E1B24]" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
                    {t('TỦ ĐỒ CÁ NHÂN', 'PERSONAL WARDROBE')}
                  </p>
                  <h2 className="font-display text-lg font-bold">
                    {t('Đã lưu yêu thích', 'Saved Wishlist')} ({items.length})
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={closeWishlist}
                aria-label={t('Đóng danh sách yêu thích', 'Close wishlist')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/15 hover:bg-[#111111] hover:text-[#FFFFFF]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div data-lenis-prevent data-modal-scroll className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Heart size={36} strokeWidth={1.2} className="text-[#6B6B6A]" />
                  <h3 className="mt-3 font-display text-xl font-bold">
                    {t('Chưa có món đồ nào', 'No saved items yet')}
                  </h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6B6B6A]">
                    {t(
                      'Bấm biểu tượng trái tim trên bất kỳ mẫu áo hoặc phụ kiện nào để lưu vào tủ đồ riêng của bạn.',
                      'Tap the heart icon on any piece to save it to your personal wardrobe.'
                    )}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#111111]/10">
                  {items.map((g) => {
                    const displayG = localizeGarment(g, lang);
                    const isSneaker = sneakerIdSet.has(g.id);
                    const itemHref = isSneaker ? '/giay' : `/san-pham/${g.id}`;
                    const savedSize =
                      getWishedSize(g.id) ?? (g.sizes.includes('L') ? 'L' : g.sizes[0]);
                    const sizeOptions = Array.from(new Set([...g.sizes, savedSize]));
                    return (
                      <li
                        key={g.id}
                        ref={(el) => {
                          rowRefs.current[g.id] = el;
                        }}
                        data-fly-scope
                        className="flex items-start gap-3.5 py-4 first:pt-0"
                      >
                        <Link
                          to={itemHref}
                          onClick={closeWishlist}
                          className="flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#111111]/10 bg-[#F5F5F4] p-1.5"
                        >
                          <img
                            src={g.cutout.cutoutUrl || g.angles[0]?.src}
                            alt={displayG.name}
                            className="max-h-full w-auto object-contain"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={itemHref}
                              onClick={closeWishlist}
                              className="truncate text-sm font-medium text-[#111111] hover:text-[#9E1B24]"
                            >
                              {displayG.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(g.id)}
                              aria-label={t('Xóa khỏi yêu thích', 'Remove from wishlist')}
                              className="shrink-0 text-[#6B6B6A] hover:text-[#9E1B24]"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B6B6A]">
                            {displayG.colorway} · Size <span className="font-semibold text-[#111111]">{savedSize}</span>
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {sizeOptions.map((sz) => {
                              const active = sz === savedSize;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() => updateWishlistSize(g.id, sz)}
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                    active
                                      ? 'border-[#111111] bg-[#111111] text-white'
                                      : 'border-[#111111]/15 bg-white text-[#6B6B6A] hover:border-[#111111]/40 hover:text-[#111111]'
                                  }`}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold tabular-nums">
                              {formatVND(g.price)}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                const originEl =
                                  (e.currentTarget.closest('[data-fly-scope]') as HTMLElement | null) ??
                                  e.currentTarget;
                                addToCart(g, savedSize, false, originEl);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#111111] bg-[#111111] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:border-[#9E1B24] hover:bg-[#9E1B24] active:scale-95"
                            >
                              <ShoppingBag size={11} />
                              <span>{t('Thêm vào giỏ', 'Add to Bag')}</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#111111]/12 bg-[#F5F5F4]/60 px-6 py-4">
                <button
                  type="button"
                  onClick={handleMoveAllToCart}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors hover:bg-[#9E1B24]"
                >
                  <span>{t('Chuyển tất cả vào giỏ hàng', 'Move All to Bag')}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
