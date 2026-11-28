import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ArrowRight, Truck, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatVND } from '../../data/atelierData';
import { localizeCatalogText } from '../../utils/catalogI18n';
import { MagneticButton } from '../motion/MagneticButton';
import { useModalScrollLock } from '../../hooks/useLenis';

const FREE_SHIP_THRESHOLD = 3000000;

export function CartDrawer() {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const {
    items,
    isOpen,
    totalCount,
    subtotal,
    closeCart,
    updateQuantity,
    changeItemSize,
    removeItem,
    clearCart,
  } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalScrollLock(isOpen, dialogRef);

  // Track inline delete / clear confirmation keys so customers never delete an item by accident
  const [confirmRemoveKey, setConfirmRemoveKey] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmRemoveKey(null);
      setConfirmClearAll(false);
      return;
    }
    requestAnimationFrame(() => closeRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  const remainingForFreeShip = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const freeShipPercent = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);

  const handleGoCheckout = () => {
    closeCart();
    navigate('/thanh-toan');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Giỏ hàng của bạn"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={closeCart}
          className="fixed inset-0 z-[95] flex justify-end overscroll-contain bg-[#111111]/45 backdrop-blur-[3px]"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col rounded-l-3xl border-l border-[#111111]/12 bg-[#FFFFFF] text-[#111111] shadow-2xl will-change-transform"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#111111]/12 px-6 py-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
                  {t('TÚI ĐỒ CỦA BẠN', 'YOUR SHOPPING BAG')}
                </p>
                <div className="mt-0.5 flex items-baseline gap-3">
                  <h2 className="font-display text-xl font-semibold">
                    {t('Giỏ hàng', 'Cart')} ({totalCount})
                  </h2>
                  {items.length > 0 && !confirmClearAll && (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="text-[10.5px] font-medium text-[#6B6B6A] underline underline-offset-4 hover:text-[#9E1B24]"
                    >
                      {t('Xóa hết', 'Clear all')}
                    </button>
                  )}
                </div>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeCart}
                aria-label="Đóng giỏ hàng"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/15 transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {/* Inline Clear-All Confirmation Banner */}
            {confirmClearAll && items.length > 0 && (
              <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#9E1B24]/25 bg-[#9E1B24]/10 px-4 py-3 text-xs">
                <span className="font-medium text-[#111111]">
                  {t(
                    `Hủy toàn bộ ${totalCount} sản phẩm trong giỏ?`,
                    `Remove all ${totalCount} items from your bag?`
                  )}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setConfirmClearAll(false);
                    }}
                    className="rounded-full bg-[#9E1B24] px-3 py-1 text-[10.5px] font-semibold uppercase text-[#FFFFFF] transition-all hover:opacity-90 active:scale-95"
                  >
                    {t('Xác nhận xóa', 'Clear all')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="rounded-full border border-[#111111]/20 bg-[#FFFFFF] px-3 py-1 text-[10.5px] font-medium text-[#111111] transition-all hover:border-[#111111] active:scale-95"
                  >
                    {t('Giữ lại', 'Keep')}
                  </button>
                </div>
              </div>
            )}

            {/* Free Ship Progress */}
            {items.length > 0 && (
              <div className="border-b border-[#111111]/10 bg-[#F5F5F4]/65 px-6 py-3">
                <div className="flex items-center gap-2 text-xs text-[#111111]">
                  {remainingForFreeShip === 0 ? (
                    <Check size={14} strokeWidth={2} className="shrink-0 text-[#16A34A]" />
                  ) : (
                    <Truck size={14} strokeWidth={1.5} className="shrink-0 text-[#9E1B24]" />
                  )}
                  {remainingForFreeShip === 0 ? (
                    <span className="font-medium">
                      {t('Bạn được ', 'Unlocked ')}{' '}
                      <strong className="text-[#16A34A]">
                        {t('Miễn phí giao hỏa tốc 2H', 'Free 2H Express Delivery')}
                      </strong>
                      !
                    </span>
                  ) : (
                    <span>
                      {t('Thêm ', 'Add ')}
                      <strong>{formatVND(remainingForFreeShip)}</strong>
                      {t(' để miễn phí giao hỏa tốc 2H', ' more for Free 2H Express Delivery')}
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#111111]/12">
                  <motion.div
                    data-testid="cart-freeship-bar"
                    initial={false}
                    animate={{ scaleX: freeShipPercent / 100 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className={`h-full w-full origin-left rounded-full ${
                      remainingForFreeShip === 0 ? 'bg-[#16A34A]' : 'bg-[#9E1B24]'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div
              data-lenis-prevent
              data-modal-scroll
              className="flex-1 overflow-y-auto overscroll-contain px-6 py-5"
            >
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="label-micro text-[10px] text-[#6B6B6A]">
                    {t('GIỎ HÀNG ĐANG TRỐNG', 'YOUR BAG IS EMPTY')}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#111111]">
                    {t('Chưa có thiết kế nào', 'No items yet')}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#6B6B6A]">
                    {t(
                      'Khám phá Drop Thu Đông ’26 hoặc trải nghiệm gạt móc trên Sào đồ để chọn món đồ hợp gu bạn nhất.',
                      'Explore our Autumn/Winter ’26 drops or browse the interactive store racks to find your fit.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      navigate('/gia-treo');
                    }}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#111111] px-6 py-2.5 text-xs font-semibold text-white transition-all hover:bg-[#9E1B24] active:scale-95"
                  >
                    <span>{t('Xem giá treo cửa hàng', 'Browse Store Racks')}</span>
                    <ArrowRight size={13} strokeWidth={1.5} />
                  </button>
                </div>
              ) : (
                <ul role="list" className="divide-y divide-[#111111]/10">
                  {items.map((item) => {
                    const rowKey = `${item.garment.id}-${item.size}`;
                    const isConfirmingRemove = confirmRemoveKey === rowKey;
                    const isShoeRow =
                      item.garment.id.startsWith('shoe-') ||
                      /^\d{2}$/.test(item.size) ||
                      item.garment.category?.toLowerCase().includes('giày');
                    const baseSizes = isShoeRow
                      ? ['38', '39', '40', '41', '42', '43', '44', '45', '46']
                      : item.garment.sizes?.length
                      ? item.garment.sizes
                      : [item.size];
                    const availableSizes = Array.from(new Set([...baseSizes, item.size]));

                    return (
                      <li key={rowKey} className="py-4 first:pt-0">
                        <div className="flex gap-4">
                          <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl border border-[#111111]/10 bg-[#F5F5F4]">
                            <img
                              src={item.garment.angles[0].src}
                              alt={item.garment.name}
                              className={`h-full w-full ${
                                item.garment.angles[0].src.startsWith('/cutouts/')
                                  ? 'object-contain p-1.5'
                                  : 'object-cover object-top'
                              }`}
                            />
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="line-clamp-2 text-sm font-medium leading-snug text-[#111111]">
                                  {localizeCatalogText(item.garment.name, lang)}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveKey(rowKey)}
                                  aria-label={`Xóa ${item.garment.name}`}
                                  className="p-0.5 text-[#6B6B6A] transition-colors hover:text-[#9E1B24]"
                                >
                                  <Trash2 size={14} strokeWidth={1.5} />
                                </button>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#6B6B6A]">
                                {t('Màu:', 'Color:')} {localizeCatalogText(item.garment.colorway, lang)}
                              </p>

                              {/* Inline Size Switcher right inside Cart */}
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6B6B6A]">
                                <span>Size:</span>
                                {availableSizes.map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() =>
                                      changeItemSize(item.garment.id, item.size, sz)
                                    }
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-all active:scale-95 ${
                                      sz === item.size
                                        ? 'bg-[#111111] text-[#FFFFFF]'
                                        : 'border border-[#111111]/15 text-[#6B6B6A] hover:border-[#111111] hover:text-[#111111]'
                                    }`}
                                  >
                                    {sz === 'ONE SIZE' ? 'OS' : sz}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                              <div className="inline-flex items-center overflow-hidden rounded-full border border-[#111111]/18">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (item.quantity <= 1) {
                                      setConfirmRemoveKey(rowKey);
                                    } else {
                                      updateQuantity(item.garment.id, item.size, -1);
                                    }
                                  }}
                                  aria-label="Giảm số lượng"
                                  className="flex h-8 w-8 items-center justify-center transition-all hover:bg-[#F4F4F5] active:scale-95 sm:h-9 sm:w-9"
                                >
                                  <Minus size={11} strokeWidth={1.5} />
                                </button>
                                <span className="w-7 text-center text-xs font-medium tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.garment.id, item.size, 1)}
                                  aria-label="Tăng số lượng"
                                  className="flex h-8 w-8 items-center justify-center transition-all hover:bg-[#F4F4F5] active:scale-95 sm:h-9 sm:w-9"
                                >
                                  <Plus size={11} strokeWidth={1.5} />
                                </button>
                              </div>

                              <span className="text-sm font-semibold tabular-nums text-[#111111]">
                                {formatVND(item.garment.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Non-blocking Inline Delete Confirmation */}
                        {isConfirmingRemove && (
                          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-[#9E1B24]/25 bg-[#9E1B24]/8 px-3.5 py-2.5 text-[11px]">
                            <span className="font-medium text-[#111111]">
                              {t('Bỏ sản phẩm này khỏi giỏ?', 'Remove this item from bag?')}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  removeItem(item.garment.id, item.size);
                                  setConfirmRemoveKey(null);
                                }}
                                className="rounded-full bg-[#9E1B24] px-3 py-1 text-[10px] font-semibold uppercase text-[#FFFFFF] transition-all hover:opacity-90 active:scale-95"
                              >
                                {t('Xóa luôn', 'Remove')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveKey(null)}
                                className="rounded-full border border-[#111111]/20 bg-[#FFFFFF] px-3 py-1 text-[10px] font-medium text-[#111111] transition-all hover:border-[#111111] active:scale-95"
                              >
                                {t('Giữ lại', 'Keep')}
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Totals & Checkout CTA */}
            {items.length > 0 && (
              <div className="border-t border-[#111111]/12 bg-[#F5F5F4]/55 px-6 py-5">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#6B6B6A]">
                    <span>{t('Vận chuyển dự kiến', 'Estimated Shipping')}</span>
                    <span>{remainingForFreeShip === 0 ? t('Miễn phí', 'Free') : '35.000₫'}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#111111]/10 pt-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                      {t('Tạm tính', 'Subtotal')}
                    </span>
                    <motion.span
                      key={subtotal}
                      initial={{ scale: 1.05, opacity: 0.72 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      className="font-display text-2xl font-bold tabular-nums text-[#111111]"
                    >
                      {formatVND(subtotal)}
                    </motion.span>
                  </div>
                </div>

                <MagneticButton
                  variant="dark"
                  onClick={handleGoCheckout}
                  className="mt-4 w-full py-3.5"
                >
                  <span>{t('Tiến hành thanh toán', 'Proceed to Checkout')}</span>
                  <ArrowRight size={14} strokeWidth={1.5} />
                </MagneticButton>
                <p className="mt-2.5 text-center text-[11px] text-[#6B6B6A]">
                  {t('Nhập mã ', 'Enter code ')}
                  <strong className="text-[#111111]">SKYBOX10</strong>
                  {t(' ở bước thanh toán để giảm 10%', ' at checkout for 10% off')}
                </p>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
