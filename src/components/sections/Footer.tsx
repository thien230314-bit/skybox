import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError(t('Vui lòng nhập đúng định dạng email (ví dụ: ten@gmail.com).', 'Please enter a valid email address.'));
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="border-t border-[#111111]/10 bg-white pt-14 text-[#111111] md:pt-16">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <div className="grid grid-cols-1 gap-10 pb-12 lg:grid-cols-12">
          {/* Newsletter */}
          <div className="lg:col-span-5">
            <Link to="/" className="font-display text-lg font-extrabold tracking-tight text-[#111111]">
              SKYBOX
            </Link>
            <h3 className="mt-3 max-w-md text-xl font-bold leading-snug text-[#111111] sm:text-2xl">
              {t(
                'Nhận ưu đãi 10% đơn đầu tiên & lịch mở bán mẫu mới sớm nhất.',
                'Get 10% off your first order & early access to new drops.'
              )}
            </h3>

            {subscribed ? (
              <div className="mt-5 flex items-center gap-2 text-sm font-medium text-[#9E1B24]">
                <Check size={16} strokeWidth={1.8} />
                <span>
                  {t(
                    'Đã đăng ký thành công! Nhập mã SKYBOX10 ở bước thanh toán nhé.',
                    'Subscribed! Enter code SKYBOX10 at checkout.'
                  )}
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="mt-5 max-w-md">
                <div className="flex items-center gap-2">
                  <label htmlFor="atelier-newsletter" className="sr-only">
                    {t('Nhập địa chỉ email của bạn', 'Enter your email address')}
                  </label>
                  <input
                    id="atelier-newsletter"
                    type="email"
                    required
                    aria-label={t('Nhập địa chỉ email nhận ưu đãi', 'Enter your email for exclusive offers')}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder={t('Nhập email nhận ưu đãi...', 'Enter your email...')}
                    className="min-h-[44px] w-full rounded-full border border-[#111111]/18 bg-white px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#9CA3AF] focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E1B24]"
                  >
                    <span>{t('Đăng ký', 'Subscribe')}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
                {emailError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#9E1B24]">
                    {emailError}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* 3 Vietnamese D2C Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="text-xs font-bold text-[#111111]">{t('Mua sắm', 'Shop')}</p>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#52525B]">
                {[
                  { label: t('Đồ Nam & Unisex', 'Men & Unisex'), to: '/gia-treo?gioi-tinh=nam' },
                  { label: t('Đồ Nữ · Đầm, Váy & Sơ mi', 'Women · Dresses, Skirts & Shirts'), to: '/gia-treo?gioi-tinh=nu' },
                  { label: t('Kệ Áo Nam, Nữ & Unisex', 'Tops Racks'), to: '/gia-treo?ke=top-all' },
                  { label: t('Kệ Đầm, Chân Váy & Quần', 'Dresses, Skirts & Bottoms'), to: '/gia-treo?ke=bottom-all' },
                  { label: t('Giày Thể Thao', 'Sneakers'), to: '/giay' },
                  { label: t('Gợi Ý Phối Đồ', 'Style Lineup'), to: '/lookbook' },
                  { label: t('Đo & Tư Vấn Size', 'Body Fit Advisor'), to: '/chon-theo-dang' },
                ].map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition-colors hover:text-[#111111]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold text-[#111111]">{t('Chính sách khách hàng', 'Customer Care')}</p>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#52525B]">
                <li>
                  <Link to="/chinh-sach#van-chuyen" className="transition-colors hover:text-[#111111]">
                    {t('Giao hỏa tốc 2 giờ & Biểu phí', '2H Express Delivery & Rates')}
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach#doi-tra" className="transition-colors hover:text-[#111111]">
                    {t('Đổi size tận nhà 14 ngày', '14-Day Free Home Size Exchange')}
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach#thanh-toan" className="transition-colors hover:text-[#111111]">
                    {t('Kiểm hàng & Thanh toán', 'Inspection & Payment')}
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach#bao-mat" className="transition-colors hover:text-[#111111]">
                    {t('Quyền riêng tư & Bảo mật', 'Privacy & Security')}
                  </Link>
                </li>
                <li>
                  <Link to="/ve-skybox" className="underline underline-offset-4 hover:text-[#111111]">
                    {t('Giới thiệu & Liên hệ Skybox', 'About & Visit Skybox')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-bold text-[#111111]">{t('Hệ thống cửa hàng', 'Flagship Stores')}</p>
              <ul className="mt-3.5 space-y-3 text-sm text-[#52525B]">
                <li>
                  <span className="block font-semibold text-[#111111]">{t('Nha Trang', 'Nha Trang')}</span>
                  <span className="text-xs">120 Yên Lãng, Khánh Hòa</span>
                </li>
                <li>
                  <span className="block font-semibold text-[#111111]">{t('Hà Nội', 'Hanoi')}</span>
                  <span className="text-xs">18 Tràng Tiền, Hoàn Kiếm</span>
                </li>
                <li className="text-xs text-[#6B7280]">{t('Mở cửa: 09:30 – 21:30 hằng ngày', 'Open daily: 09:30 – 21:30')}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111111]/10 pb-20 pt-5 text-xs text-[#6B7280] sm:pb-6 sm:pl-16 sm:pr-20">
          <span>{t('© 2026 Skybox Việt Nam. Bản quyền thuộc về Thiên.', '© 2026 Skybox Vietnam. Copyright © Thiên.')}</span>
          <span>{t('Hotline hỗ trợ: 1900 6868', 'Support Hotline: 1900 6868')} · Instagram &amp; TikTok @skybox.vn</span>
        </div>
      </div>
    </footer>
  );
}
