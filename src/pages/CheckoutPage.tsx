import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Tag, ShieldCheck, ArrowLeft, Trash2, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useModalScrollLock } from '../hooks/useLenis';
import { formatVND } from '../data/atelierData';
import { MagneticButton } from '../components/motion/MagneticButton';

const PAYMENT_LABELS: Record<'cod' | 'qr' | 'card', string> = {
  qr: 'Chuyển khoản nhanh VietQR / MoMo',
  cod: 'Thanh toán khi nhận hàng (COD)',
  card: 'Thẻ Visa / Mastercard / Apple Pay',
};

export function CheckoutPage() {
  const { items, totalCount, subtotal, removeItem, clearCart } = useCart();
  const { t } = useLanguage();

  const [couponInput, setCouponInput] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'qr' | 'card'>('qr');
  const [formError, setFormError] = useState('');
  const [confirmingOrder, setConfirmingOrder] = useState(false);
  const confirmDialogRef = useRef<HTMLDivElement>(null);
  useModalScrollLock(confirmingOrder, confirmDialogRef);
  const [confirmCancelOrder, setConfirmCancelOrder] = useState(false);
  const [orderCancelled, setOrderCancelled] = useState(false);
  const [placedSnapshot, setPlacedSnapshot] = useState<{
    code: string;
    count: number;
    total: number;
    paymentLabel: string;
  } | null>(null);
  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    city: 'TP. Hồ Chí Minh',
    address: '',
    note: '',
  });

  const shippingFee = subtotal >= 3000000 || subtotal === 0 ? 0 : 35000;
  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'SKYBOX10' || code === 'AURELIA10') {
      setDiscountApplied(true);
      setCouponError('');
    } else {
      setCouponError('Mã không hợp lệ. Thử nhập mã SKYBOX10 để giảm 10%!');
    }
  };

  const handleRequestReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customer.fullName.trim();
    const cleanedPhone = customer.phone.replace(/[\s.-]/g, '');
    const trimmedAddress = customer.address.trim();

    if (trimmedName.length < 2) {
      setFormError('Vui lòng nhập đầy đủ họ và tên người nhận (tối thiểu 2 ký tự).');
      return;
    }
    if (!/^0\d{9,10}$/.test(cleanedPhone)) {
      setFormError('Số điện thoại Việt Nam chưa hợp lệ (bắt đầu bằng số 0, gồm 10–11 chữ số).');
      return;
    }
    if (trimmedAddress.length < 6) {
      setFormError('Vui lòng nhập địa chỉ giao hàng chi tiết (số nhà, tên đường, phường/xã).');
      return;
    }

    setFormError('');
    setConfirmingOrder(true);
  };

  const handleFinalizeOrder = () => {
    const randomCode = `AUR-26${Math.floor(1000 + Math.random() * 9000)}`;
    setPlacedSnapshot({
      code: randomCode,
      count: totalCount,
      total: finalTotal,
      paymentLabel: PAYMENT_LABELS[paymentMethod],
    });
    setConfirmingOrder(false);
    setOrderCancelled(false);
    setConfirmCancelOrder(false);
    clearCart();
  };

  if (placedSnapshot) {
    if (orderCancelled) {
      return (
        <div className="flex min-h-[78vh] flex-col items-center justify-center bg-[#FFFFFF] px-5 pb-20 pt-28 text-center">
          <XCircle size={46} strokeWidth={1.3} className="text-[#9E1B24]" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B24]">
            ĐÃ HỦY ĐƠN HÀNG
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#111111] sm:text-4xl">
            Đơn hàng #{placedSnapshot.code} đã được hủy
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6B6B6A]">
            Skybox đã ghi nhận yêu cầu hủy đơn hàng và không thực hiện thu phí hoặc điều phối giao vận cho mã đơn này.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/gia-treo"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
            >
              Khám phá lại giá treo
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#111111]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all hover:border-[#111111] active:scale-[0.97]"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-[78vh] flex-col items-center justify-center bg-[#FFFFFF] px-5 pb-20 pt-28 text-center">
        <CheckCircle2 size={46} strokeWidth={1.3} className="text-[#9E1B24]" />
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B24]">
          ĐẶT HÀNG THÀNH CÔNG
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#111111] sm:text-4xl">
          Cảm ơn {customer.fullName || 'bạn'} đã chọn Skybox!
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6B6B6A]">
          Mã đơn hàng của bạn là <strong className="text-[#111111]">#{placedSnapshot.code}</strong> ({placedSnapshot.count}{' '}
          sản phẩm · <strong className="text-[#111111]">{formatVND(placedSnapshot.total)}</strong>). Nhân viên cửa hàng sẽ liên hệ xác nhận giao hỏa tốc qua số{' '}
          <strong className="text-[#111111]">{customer.phone}</strong>.
        </p>

        <div className="mt-6 w-full max-w-md rounded-3xl border border-[#111111]/12 bg-[#F4F4F5]/80 p-5 text-left text-xs text-[#6B6B6A]">
          <div className="flex justify-between py-1">
            <span>Người nhận:</span>
            <span className="font-semibold text-[#111111]">{customer.fullName}</span>
          </div>
          <div className="flex justify-between py-1">
            <span>Địa chỉ:</span>
            <span className="max-w-[240px] truncate font-medium text-[#111111]">
              {customer.address}, {customer.city}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span>Thanh toán:</span>
            <span className="font-medium text-[#111111]">{placedSnapshot.paymentLabel}</span>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/gia-treo"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
          >
            Tiếp tục mua sắm
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#111111]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all hover:border-[#111111] active:scale-[0.97]"
          >
            Về trang chủ
          </Link>
        </div>

        {/* Immediate order cancellation safety with inline confirmation */}
        <div className="mt-8 w-full max-w-md">
          {confirmCancelOrder ? (
            <div className="rounded-2xl border border-[#9E1B24]/30 bg-[#9E1B24]/6 p-4 text-xs">
              <p className="font-semibold text-[#9E1B24]">
                Bạn muốn hủy đơn hàng #{placedSnapshot.code} vừa đặt?
              </p>
              <div className="mt-3 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrderCancelled(true)}
                  className="rounded-full bg-[#9E1B24] px-4 py-2 font-semibold uppercase tracking-[0.08em] text-[#FFFFFF] transition-all hover:bg-[#111111] active:scale-[0.97]"
                >
                  Xác nhận hủy đơn
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancelOrder(false)}
                  className="rounded-full border border-[#111111]/20 bg-[#FFFFFF] px-4 py-2 font-semibold uppercase tracking-[0.08em] text-[#111111] transition-all hover:border-[#111111] active:scale-[0.97]"
                >
                  Giữ đơn hàng
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmCancelOrder(true)}
              className="text-xs font-medium text-[#6B6B6A] underline underline-offset-4 transition-colors hover:text-[#9E1B24]"
            >
              Đổi ý? Hủy đơn vừa đặt
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-24 pt-[76px] md:pt-[92px]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
        <Link
          to="/gia-treo"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#6B6B6A] hover:text-[#111111]"
        >
          <ArrowLeft size={14} />
          <span>{t('Quay lại giá treo cửa hàng', 'Back to store racks')}</span>
        </Link>

        <h1 className="mt-4 font-display text-3xl font-bold text-[#111111] sm:text-4xl">
          {t('Thanh Toán Đơn Hàng', 'Order Checkout')}
        </h1>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#111111]/10 bg-[#F4F4F5]/80 px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-semibold">{t('Giỏ hàng của bạn đang trống', 'Your cart is empty')}</h2>
            <p className="mt-2 text-sm text-[#6B6B6A]">
              {t(
                'Hãy thêm ít nhất một sản phẩm vào giỏ trước khi tiến hành thanh toán.',
                'Add at least one item to your cart before proceeding to checkout.'
              )}
            </p>
            <Link
              to="/gia-treo"
              className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
            >
              {t('Đi tới giá treo cửa hàng', 'Browse Store Racks')}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleRequestReview} className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Customer & Payment Form */}
            <div className="space-y-8 lg:col-span-7">
              <div className="rounded-3xl border border-[#111111]/12 bg-[#FFFFFF] p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold">{t('1. Thông tin giao hàng', '1. Shipping Details')}</h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="checkout-fullname" className="mb-1 block text-xs font-medium">
                      Họ và tên *
                    </label>
                    <input
                      id="checkout-fullname"
                      type="text"
                      required
                      value={customer.fullName}
                      onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      placeholder="Nguyễn Gia Hân"
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="mb-1 block text-xs font-medium">
                      Số điện thoại *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      placeholder="090x xxx xxx"
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-city" className="mb-1 block text-xs font-medium">
                      Tỉnh / Thành phố *
                    </label>
                    <select
                      id="checkout-city"
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    >
                      <option>TP. Hồ Chí Minh (Giao hỏa tốc 2H)</option>
                      <option>Hà Nội (Giao hỏa tốc 2H)</option>
                      <option>Đà Nẵng</option>
                      <option>Tỉnh / Thành khác</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="checkout-address" className="mb-1 block text-xs font-medium">
                      Địa chỉ nhận hàng *
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      placeholder="Số nhà, tên đường, phường/quận"
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label htmlFor="checkout-note" className="mb-1 block text-xs font-medium">
                    Ghi chú giao hàng (tuỳ chọn)
                  </label>
                  <input
                    id="checkout-note"
                    type="text"
                    value={customer.note}
                    onChange={(e) => setCustomer({ ...customer, note: e.target.value })}
                    placeholder="Ví dụ: Giao giờ hành chính, gói hộp quà..."
                    className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-3xl border border-[#111111]/12 bg-[#FFFFFF] p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold">{t('2. Phương thức thanh toán', '2. Payment Method')}</h2>
                <div className="mt-4 space-y-3 text-sm">
                  {[
                    { id: 'qr', title: 'Chuyển khoản nhanh VietQR / MoMo', sub: 'Xác nhận tự động ngay lập tức' },
                    { id: 'cod', title: 'Thanh toán khi nhận hàng (COD)', sub: 'Được kiểm tra sản phẩm trước khi thanh toán' },
                    { id: 'card', title: 'Thẻ Visa / Mastercard / Apple Pay', sub: 'Hỗ trợ trả góp 0% kỳ hạn 3 tháng' },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all active:scale-[0.99] ${
                        paymentMethod === opt.id
                          ? 'border-[#111111] bg-[#F4F4F5]'
                          : 'border-[#111111]/15 hover:border-[#111111]/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id as 'cod' | 'qr' | 'card')}
                        className="mt-1 accent-[#9E1B24]"
                      />
                      <div>
                        <p className="font-semibold text-[#111111]">{opt.title}</p>
                        <p className="text-xs text-[#6B6B6A]">{opt.sub}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#111111]/12 bg-[#F4F4F5]/80 p-6 sm:p-7 lg:sticky lg:top-24">
                <h2 className="font-display text-lg font-bold">{t(`Tóm tắt đơn hàng (${totalCount})`, `Order Summary (${totalCount})`)}</h2>

                <ul className="mt-4 space-y-2.5">
                  {items.map((item) => (
                    <li
                      key={`${item.garment.id}-${item.size}`}
                      className="flex gap-3 rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-3"
                    >
                      <img
                        src={item.garment.angles[0].src}
                        alt={item.garment.name}
                        className={`h-16 w-12 shrink-0 rounded-xl border border-[#111111]/10 ${
                          item.garment.angles[0].src.startsWith('/cutouts/')
                            ? 'bg-[#F4F4F5] object-contain p-1'
                            : 'object-cover object-top'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-sm font-medium">{item.garment.name}</p>
                          <button
                            type="button"
                            onClick={() => removeItem(item.garment.id, item.size)}
                            aria-label="Xóa sản phẩm"
                            className="rounded-full p-1 text-[#6B6B6A] transition-colors hover:bg-[#F4F4F5] hover:text-[#9E1B24] active:scale-95"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <p className="text-xs text-[#6B6B6A]">
                          Màu: {item.garment.colorway} · Size {item.size} · SL: {item.quantity}
                        </p>
                        <p className="mt-1 text-xs font-semibold tabular-nums">
                          {formatVND(item.garment.price * item.quantity)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Coupon */}
                <div className="mt-4 border-t border-[#111111]/12 pt-4">
                  <label htmlFor="checkout-coupon" className="mb-1.5 block text-xs font-medium text-[#6B6B6A]">
                    Mã giảm giá
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6B6A]" />
                      <input
                        id="checkout-coupon"
                        type="text"
                        aria-label="Mã giảm giá"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Nhập mã SKYBOX10"
                        className="min-h-[42px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] py-2.5 pl-8 pr-3 text-xs uppercase transition-colors focus:border-[#111111] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="min-h-[42px] rounded-full border border-[#111111] bg-[#111111] px-5 text-xs font-semibold uppercase text-[#FFFFFF] transition-all hover:border-[#9E1B24] hover:bg-[#9E1B24] active:scale-[0.97]"
                    >
                      Áp dụng
                    </button>
                  </div>
                  {discountApplied && (
                    <p className="mt-1.5 text-xs font-medium text-[#9E1B24]">
                      ✓ Đã áp dụng mã SKYBOX10 (-10%)
                    </p>
                  )}
                  {couponError && <p className="mt-1.5 text-xs text-[#9E1B24]">{couponError}</p>}
                </div>

                {/* Totals */}
                <div className="mt-4 space-y-2 border-t border-[#111111]/12 pt-4 text-xs">
                  <div className="flex justify-between text-[#6B6B6A]">
                    <span>Tạm tính</span>
                    <span className="tabular-nums">{formatVND(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#9E1B24]">
                      <span>Giảm giá (10%)</span>
                      <span className="tabular-nums">-{formatVND(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6B6B6A]">
                    <span>Phí vận chuyển</span>
                    <span>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#111111]/15 pt-3 text-sm font-bold">
                    <span>Tổng thanh toán</span>
                    <span className="font-display text-2xl tabular-nums text-[#111111]">
                      {formatVND(finalTotal)}
                    </span>
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="mt-4 rounded-2xl border border-[#9E1B24]/30 bg-[#9E1B24]/6 px-3.5 py-2.5 text-xs font-medium text-[#9E1B24]">
                    {formError}
                  </p>
                )}

                <MagneticButton type="submit" variant="dark" className="mt-5 min-h-[48px] w-full py-4 active:scale-[0.97]">
                  <span>{t('Kiểm tra & Xác nhận', 'Review & Confirm Order')} — {formatVND(finalTotal)}</span>
                </MagneticButton>

                <p className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-[#6B6B6A]">
                  <ShieldCheck size={13} className="text-[#9E1B24]" />
                  <span>Bảo mật thông tin ·</span>
                  <Link to="/chinh-sach" className="underline underline-offset-2 hover:text-[#111111]">
                    Chính sách đổi trả &amp; vận chuyển
                  </Link>
                </p>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Pre-order Review & Confirmation Dialog */}
      {confirmingOrder && (
        <div
          ref={confirmDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-confirm-title"
          onClick={() => setConfirmingOrder(false)}
          className="fixed inset-0 z-[95] flex items-center justify-center overscroll-contain bg-[#111111]/55 p-4 backdrop-blur-sm"
        >
          <div
            data-lenis-prevent
            data-modal-scroll
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl border border-[#111111]/12 bg-[#FFFFFF] p-6 text-[#111111] shadow-2xl sm:p-8"
          >
            <div className="flex items-start gap-3 border-b border-[#111111]/15 pb-4">
              <AlertCircle size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#9E1B24]" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E1B24]">
                  BƯỚC XÁC NHẬN CUỐI
                </p>
                <h2 id="checkout-confirm-title" className="mt-1 font-display text-2xl font-bold">
                  Xác nhận thông tin đặt hàng
                </h2>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 rounded-2xl border border-[#111111]/10 bg-[#F4F4F5] p-4 text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-[#6B6B6A]">Khách hàng:</span>
                <span className="text-right font-semibold">
                  {customer.fullName} · {customer.phone}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B6B6A]">Địa chỉ giao:</span>
                <span className="text-right font-medium">
                  {customer.address}, {customer.city}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6B6B6A]">Thanh toán:</span>
                <span className="text-right font-medium">{PAYMENT_LABELS[paymentMethod]}</span>
              </div>
              {customer.note && (
                <div className="flex justify-between gap-4">
                  <span className="text-[#6B6B6A]">Ghi chú:</span>
                  <span className="text-right italic">{customer.note}</span>
                </div>
              )}
            </div>

            <div className="mt-4 max-h-40 overflow-y-auto border-y border-[#111111]/12 py-3 text-xs">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6A]">
                {totalCount} sản phẩm đã chọn
              </p>
              <ul className="space-y-1.5">
                {items.map((it) => (
                  <li key={`${it.garment.id}-${it.size}`} className="flex justify-between gap-3">
                    <span className="truncate font-medium">
                      {it.garment.name} (Size {it.size}) × {it.quantity}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {formatVND(it.garment.price * it.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex items-baseline justify-between text-sm font-bold">
              <span>Tổng cộng thanh toán</span>
              <span className="font-display text-2xl tabular-nums text-[#9E1B24]">
                {formatVND(finalTotal)}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row-reverse">
              <button
                type="button"
                onClick={handleFinalizeOrder}
                className="flex-1 rounded-full bg-[#111111] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
              >
                Xác nhận đặt hàng ngay
              </button>
              <button
                type="button"
                onClick={() => setConfirmingOrder(false)}
                className="rounded-full border border-[#111111]/25 bg-transparent px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] transition-all hover:border-[#111111] active:scale-[0.97]"
              >
                Quay lại chỉnh sửa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
