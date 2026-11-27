import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, CheckCircle2, ArrowRight, CalendarClock } from 'lucide-react';
import { STORY_PLATES } from '../data/atelierData';
import { MagneticButton } from '../components/motion/MagneticButton';
import { useLanguage } from '../context/LanguageContext';

interface BookingRecord {
  id: string;
  name: string;
  phone: string;
  store: string;
  service: string;
  date: string;
  slot: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

const BOOKING_STORAGE_KEY = 'aurelia_bookings_v1';
const BOOKING_SERVICES = [
  'Thử đồ theo kệ Nam & Nữ · Miễn phí (0₫)',
  'Đo size & Phối thử cả bộ 1-1 · Miễn phí (0₫)',
];
const BOOKING_SLOTS = ['10:00', '14:00', '16:30', '19:00'];

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function getTomorrowIso() {
  return new Date(Date.now() + 86400000).toISOString().slice(0, 10);
}

function loadBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(BOOKING_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as BookingRecord[]) : [];
  } catch {
    return [];
  }
}

export function AboutPage() {
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<BookingRecord[]>(loadBookings);
  const [activeBooking, setActiveBooking] = useState<BookingRecord | null>(null);
  const [bookingError, setBookingError] = useState('');
  const [cancelledNotice, setCancelledNotice] = useState(false);
  const [form, setForm] = useState(() => ({
    name: '',
    phone: '',
    store: 'Thảo Điền, TP.HCM',
    service: BOOKING_SERVICES[0],
    date: getTomorrowIso(),
    slot: '14:00',
  }));

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota issues
    }
  }, [bookings]);

  const isSlotTaken = (store: string, date: string, slot: string) =>
    bookings.some(
      (b) => b.status === 'confirmed' && b.store === store && b.date === date && b.slot === slot
    );

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = form.phone.replace(/[\s.-]/g, '');
    if (form.name.trim().length < 2) {
      setBookingError('Vui lòng nhập họ và tên đầy đủ.');
      return;
    }
    if (!/^0\d{9,10}$/.test(cleanedPhone)) {
      setBookingError('Số điện thoại chưa đúng định dạng (10–11 số, bắt đầu bằng 0).');
      return;
    }
    if (!form.date) {
      setBookingError('Vui lòng chọn ngày dự kiến ghé cửa hàng.');
      return;
    }
    if (isSlotTaken(form.store, form.date, form.slot)) {
      setBookingError(
        `Khung giờ ${form.slot} ngày ${form.date} tại ${form.store} đã có lịch đặt, vui lòng chọn khung giờ khác.`
      );
      return;
    }

    const created: BookingRecord = {
      id: `BOOK-${Math.floor(1000 + Math.random() * 9000)}`,
      name: form.name.trim(),
      phone: cleanedPhone,
      store: form.store,
      service: form.service,
      date: form.date,
      slot: form.slot,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [created, ...prev]);
    setActiveBooking(created);
    setCancelledNotice(false);
    setBookingError('');
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    setActiveBooking(null);
    setCancelledNotice(true);
    setBookingError('');
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-24 pt-[76px] text-[#111111] md:pt-[92px]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
        {/* Sharp Architectural Editorial Statement */}
        <div className="grid grid-cols-1 gap-10 border-b border-[#111111]/12 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#6B6B6A]">
              {t('CÂU CHUYỆN THƯƠNG HIỆU · SÀI GÒN & HÀ NỘI', 'BRAND STORY · SAIGON & HANOI')}
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-normal leading-[1.06] text-[#111111] sm:text-5xl">
              {t('Thời trang tối giản, cá tính cho thế hệ mới.', 'Minimalist tailoring crafted for the new generation.')}
            </h1>
          </div>
          <div className="flex flex-col justify-end lg:col-span-6">
            <p className="text-sm leading-[1.65] text-[#52525B] md:text-base">
              {t(
                'Ra đời giữa nhịp sống sáng tạo của Sài Gòn và Hà Nội, Skybox hướng đến những thiết kế sắc nét, ứng dụng cao và bền vững theo thời gian. Mỗi chiếc hoodie 480 GSM, áo khoác workwear hay cardigan len Merino đều được hoàn thiện chuẩn xác từ chất liệu thật.',
                'Born between the creative rhythm of Saigon and Hanoi, Skybox focuses on sharp silhouettes, everyday utility, and enduring textiles — from 480 GSM hoodies to structured workwear and Merino knits.'
              )}
            </p>
            <div className="mt-6">
              <Link
                to="/gia-treo"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#111111]/20 bg-[#FFFFFF] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#111111] transition-all hover:border-[#9E1B24] hover:bg-[#9E1B24] hover:text-[#FFFFFF] active:scale-[0.97]"
              >
                <span>{t('Khám phá Giá Treo Thu Đông ’26', 'Explore FW ’26 Store Racks')}</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Minimalist Streetwear Visual Pillars */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STORY_PLATES.map((plate) => (
            <figure key={plate.plate} className="group flex flex-col">
              <div className="aspect-[3/4] overflow-hidden rounded-3xl bg-[#F4F4F5]">
                <img
                  src={plate.image}
                  alt={plate.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="mt-4">
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6B6B6A]">
                  {plate.plate}
                </span>
                <h2 className="mt-1 font-display text-lg font-semibold text-[#111111]">
                  {plate.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6B6B6A]">{plate.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Flagship Stores & Private Fitting Booking */}
        <div className="mt-20 grid grid-cols-1 gap-10 border-t border-[#111111]/12 pt-16 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#6B6B6A]">
                {t('HỆ THỐNG FLAGSHIP STORE', 'FLAGSHIP STORES')}
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-normal text-[#111111]">
                {t('Ghé thử đồ trực tiếp tại cửa hàng', 'Visit our physical ateliers')}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#111111]/10 bg-[#F4F4F5]/80 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  TP. Hồ Chí Minh
                </p>
                <p className="mt-2.5 flex items-start gap-2 text-xs text-[#6B6B6A]">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-[#9E1B24]" />
                  <span>42 Xuân Thủy, Thảo Điền, TP. Thủ Đức</span>
                </p>
                <p className="mt-2 flex items-center gap-2 text-xs text-[#6B6B6A]">
                  <Clock size={13} className="shrink-0" />
                  <span>09:30 – 21:30 (Thứ 2 – Chủ Nhật)</span>
                </p>
              </div>

              <div className="rounded-3xl border border-[#111111]/10 bg-[#F4F4F5]/80 p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  Hà Nội
                </p>
                <p className="mt-2.5 flex items-start gap-2 text-xs text-[#6B6B6A]">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-[#9E1B24]" />
                  <span>18 Tràng Tiền, Quận Hoàn Kiếm</span>
                </p>
                <p className="mt-2 flex items-center gap-2 text-xs text-[#6B6B6A]">
                  <Clock size={13} className="shrink-0" />
                  <span>09:30 – 21:30 (Thứ 2 – Chủ Nhật)</span>
                </p>
              </div>
            </div>
          </div>

          {/* Private Styling Booking Form */}
          <div className="rounded-3xl border border-[#111111]/10 bg-[#F4F4F5]/80 p-6 sm:p-8 lg:col-span-6">
            <h3 className="font-editorial text-2xl font-normal text-[#111111]">
              {t('Đặt lịch Stylist tư vấn riêng', 'Book a Private Stylist Session')}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B6B6A]">
              {t(
                'Giữ trước size bạn thích tại cửa hàng và nhận tư vấn phối đồ 1-1 miễn phí (0₫).',
                'Reserve your preferred sizes in-store with a complimentary 1-on-1 stylist session (0₫).'
              )}
            </p>

            {cancelledNotice && !activeBooking && (
              <p
                role="status"
                className="mt-4 rounded-2xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-medium text-[#111111]"
              >
                Đã hủy lịch hẹn trước đó. Bạn có thể chọn khung giờ mới bất kỳ bên dưới.
              </p>
            )}

            {activeBooking ? (
              <div className="mt-6 space-y-4 rounded-2xl border border-[#111111]/15 bg-[#FFFFFF] p-5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="shrink-0 text-[#9E1B24]" />
                    <p className="font-semibold text-[#111111]">
                      Đã giữ lịch thành công (#{activeBooking.id})
                    </p>
                  </div>
                  <span className="rounded-full border border-[#111111]/15 bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
                    Trạng thái: Đã xác nhận giữ lịch
                  </span>
                </div>

                <dl className="space-y-1.5 border-y border-[#111111]/10 py-3 text-xs text-[#52525B]">
                  <div className="flex justify-between gap-3">
                    <dt>Khách hàng:</dt>
                    <dd className="font-semibold text-[#111111]">
                      {activeBooking.name} · {activeBooking.phone}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Dịch vụ:</dt>
                    <dd className="font-medium text-[#111111]">{activeBooking.service}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Chi nhánh &amp; Giờ:</dt>
                    <dd className="font-semibold text-[#9E1B24]">
                      {activeBooking.store} · {activeBooking.slot} ngày {activeBooking.date}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveBooking(null);
                      setBookingError('');
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-all hover:bg-[#9E1B24] hover:border-[#9E1B24] active:scale-[0.97]"
                  >
                    Đổi khung giờ khác
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(activeBooking.id)}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#111111]/20 bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#111111] transition-all hover:border-[#9E1B24] hover:text-[#9E1B24] active:scale-[0.97]"
                  >
                    Hủy lịch hẹn
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-name" className="mb-1 block text-xs font-medium text-[#111111]">
                      Họ và tên
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Nguyễn Minh Anh"
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="booking-phone" className="mb-1 block text-xs font-medium text-[#111111]">
                      Số điện thoại
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="090x xxx xxx"
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-service" className="mb-1 block text-xs font-medium text-[#111111]">
                    Dịch vụ tư vấn
                  </label>
                  <select
                    id="booking-service"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                  >
                    {BOOKING_SERVICES.map((srv) => (
                      <option key={srv} value={srv}>
                        {srv}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="booking-store" className="mb-1 block text-xs font-medium text-[#111111]">
                      Chi nhánh
                    </label>
                    <select
                      id="booking-store"
                      value={form.store}
                      onChange={(e) => setForm({ ...form, store: e.target.value })}
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    >
                      <option>Thảo Điền, TP.HCM</option>
                      <option>Tràng Tiền, Hà Nội</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="booking-date" className="mb-1 block text-xs font-medium text-[#111111]">
                      Ngày dự kiến
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      required
                      min={getTodayIso()}
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className="min-h-[44px] w-full rounded-xl border border-[#111111]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm transition-colors focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#111111]">
                    <CalendarClock size={13} className="text-[#9E1B24]" />
                    <span>Chọn khung giờ trống trong ngày</span>
                  </span>
                  <div className="grid grid-cols-4 gap-2" role="group" aria-label="Khung giờ trống">
                    {BOOKING_SLOTS.map((slot) => {
                      const taken = isSlotTaken(form.store, form.date, slot);
                      const active = form.slot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            setForm({ ...form, slot });
                            setBookingError('');
                          }}
                          aria-pressed={active}
                          className={`min-h-[40px] rounded-xl border px-2 py-2 text-xs font-semibold tabular-nums transition-all active:scale-[0.97] ${
                            active
                              ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                              : taken
                              ? 'border-[#9E1B24]/30 bg-[#FFFFFF]/60 text-[#6B6B6A] line-through'
                              : 'border-[#111111]/15 bg-[#FFFFFF] text-[#111111] hover:border-[#111111]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {bookingError && (
                  <p role="alert" className="rounded-2xl border border-[#9E1B24]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-medium text-[#9E1B24]">
                    {bookingError}
                  </p>
                )}

                <MagneticButton type="submit" variant="dark" className="min-h-[44px] w-full py-3.5 active:scale-[0.97]">
                  <span>{t('Xác nhận đặt lịch hẹn', 'Confirm Appointment')}</span>
                </MagneticButton>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
