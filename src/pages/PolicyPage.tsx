import { Link } from 'react-router-dom';
import { Truck, RotateCcw, CreditCard, ShieldCheck, PhoneCall, Mail, MapPin, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function PolicyPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-white pb-24 pt-[76px] text-[#111111] md:pt-[92px]">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        {/* Header */}
        <header className="border-b border-[#111111]/10 pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B24]">
            {t('TRUNG TÂM HỖ TRỢ KHÁCH HÀNG · SKYBOX', 'CUSTOMER SUPPORT CENTER · SKYBOX')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
            {t('Chính sách bán hàng, vận chuyển & bảo mật', 'Shipping, Returns & Privacy Policies')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B7280] sm:text-base">
            {t(
              'Cam kết rõ ràng, minh bạch về quyền lợi đổi trả, kiểm hàng đồng kiểm và an toàn thông tin khi bạn mua sắm tại Skybox Việt Nam.',
              'Transparent commitments on 14-day home size exchanges, delivery inspection, and data protection when shopping with Skybox Vietnam.'
            )}
          </p>
        </header>

        {/* Quick Section Nav */}
        <nav aria-label={t('Mục lục chính sách', 'Policy navigation')} className="mt-6 flex flex-wrap gap-2">
          {[
            { href: '#van-chuyen', label: t('Vận chuyển & Biểu phí', 'Shipping & Rates') },
            { href: '#doi-tra', label: t('Đổi size & Bảo hành', 'Exchange & Warranty') },
            { href: '#thanh-toan', label: t('Thanh toán', 'Payment') },
            { href: '#bao-mat', label: t('Quyền riêng tư & Bảo mật', 'Privacy & Security') },
            { href: '#lien-he', label: t('Hỗ trợ trực tiếp', 'Direct Support') },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[40px] items-center rounded-md border border-[#111111]/15 px-3.5 py-2 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#F5F5F4]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Policy Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Shipping */}
          <section id="van-chuyen" className="rounded-lg border border-[#111111]/12 bg-[#FAFAFA] p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-[#111111]">
              <Truck size={20} strokeWidth={1.6} className="text-[#9E1B24]" />
              <h2 className="font-display text-xl font-bold sm:text-2xl">
                {t('1. Vận chuyển & Biểu phí', '1. Shipping & Delivery Rates')}
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
              <li>
                <strong className="text-[#111111]">Giao hỏa tốc 2 giờ:</strong> Áp dụng nội thành TP.HCM &amp; Hà Nội cho đơn đặt trước 20:00 mỗi ngày.
              </li>
              <li>
                <strong className="text-[#111111]">Giao tiêu chuẩn toàn quốc:</strong> Thời gian dự kiến 2–4 ngày làm việc qua đơn vị vận chuyển đối tác.
              </li>
              <li>
                <strong className="text-[#111111]">Biểu phí vận chuyển:</strong> Đồng giá <strong>35.000₫</strong> toàn quốc. <strong>Miễn phí vận chuyển</strong> cho mọi đơn hàng từ <strong>3.000.000₫</strong> trở lên.
              </li>
              <li>
                <strong className="text-[#111111]">Đồng kiểm khi nhận hàng:</strong> Khách hàng được mở hộp kiểm tra mẫu mã, màu sắc và size trước khi thanh toán.
              </li>
            </ul>
          </section>

          {/* Returns & Warranty */}
          <section id="doi-tra" className="rounded-lg border border-[#111111]/12 bg-[#FAFAFA] p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-[#111111]">
              <RotateCcw size={20} strokeWidth={1.6} className="text-[#9E1B24]" />
              <h2 className="font-display text-xl font-bold sm:text-2xl">
                {t('2. Đổi trả 14 ngày & Bảo hành', '2. 14-Day Returns & Warranty')}
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
              <li>
                <strong className="text-[#111111]">Đổi size / đổi màu miễn phí tại nhà trong 14 ngày:</strong> Shipper thu hồi món cũ và giao size mới tận nơi 1 lần hoàn toàn miễn phí cho sản phẩm còn nguyên tem mác, chưa qua giặt ủi.
              </li>
              <li>
                <strong className="text-[#111111]">Hoàn tiền 100%:</strong> Nếu sản phẩm có lỗi sản xuất từ vải, đường may, dây kéo hoặc giao sai mẫu.
              </li>
              <li>
                <strong className="text-[#111111]">Bảo hành trọn đời đường may &amp; cúc bấm:</strong> Hỗ trợ sửa chữa, thay cúc hoặc gia cố đường chỉ miễn phí tại hệ thống flagship Thảo Điền &amp; Tràng Tiền.
              </li>
            </ul>
          </section>

          {/* Payment */}
          <section id="thanh-toan" className="rounded-lg border border-[#111111]/12 bg-[#FAFAFA] p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-[#111111]">
              <CreditCard size={20} strokeWidth={1.6} className="text-[#9E1B24]" />
              <h2 className="font-display text-xl font-bold sm:text-2xl">
                {t('3. Phương thức thanh toán', '3. Payment Methods')}
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
              <li>
                <strong className="text-[#111111]">Chuyển khoản nhanh VietQR / MoMo:</strong> Xác nhận đơn tự động tức thì và ưu tiên đóng gói xuất kho trong 30 phút.
              </li>
              <li>
                <strong className="text-[#111111]">Thanh toán khi nhận hàng (COD):</strong> Thanh toán tiền mặt hoặc quét QR trực tiếp với bưu tá sau khi kiểm tra sản phẩm.
              </li>
              <li>
                <strong className="text-[#111111]">Thẻ nội địa Napas / Visa / Mastercard / Apple Pay:</strong> Hỗ trợ quẹt thẻ tại showroom hoặc thanh toán trực tuyến bảo mật.
              </li>
            </ul>
          </section>

          {/* Privacy & Data Protection */}
          <section id="bao-mat" className="rounded-lg border border-[#111111]/12 bg-[#FAFAFA] p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-[#111111]">
              <ShieldCheck size={20} strokeWidth={1.6} className="text-[#9E1B24]" />
              <h2 className="font-display text-xl font-bold sm:text-2xl">
                {t('4. Quyền riêng tư & Bảo mật', '4. Privacy & Security')}
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
              <li>
                <strong className="text-[#111111]">Phạm vi thu thập dữ liệu:</strong> Họ tên, số điện thoại, địa chỉ giao hàng và số đo gợi ý size được sử dụng duy nhất để xử lý đơn hàng và tư vấn trang phục vừa vặn.
              </li>
              <li>
                <strong className="text-[#111111]">Lưu trữ cục bộ an toàn:</strong> Hồ sơ số đo cơ thể và giỏ hàng được lưu trên trình duyệt của chính bạn, không bán hay chia sẻ cho bên thứ ba ngoài đơn vị giao vận.
              </li>
              <li>
                <strong className="text-[#111111]">Yêu cầu xóa dữ liệu:</strong> Liên hệ bất kỳ lúc nào qua hotline hoặc email CSKH để yêu cầu chỉnh sửa hoặc hủy dữ liệu đơn hàng.
              </li>
            </ul>
          </section>
        </div>

        {/* Contact Support Box */}
        <section id="lien-he" className="mt-10 rounded-lg border border-[#111111]/15 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-[#111111] sm:text-2xl">
                {t('Cần hỗ trợ nhanh về đơn hàng hoặc size vừa dáng?', 'Need quick help with your order or sizing?')}
              </h2>
              <p className="mt-1.5 text-sm text-[#6B7280] sm:text-base">
                {t(
                  'Đội ngũ tư vấn Skybox trực tuyến từ 09:30 – 21:30 hằng ngày (kể cả Chủ Nhật & ngày lễ).',
                  'Skybox support is available daily from 09:30 – 21:30 including weekends & holidays.'
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-5 text-sm text-[#111111]">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <PhoneCall size={15} className="text-[#9E1B24]" />
                  1900 6868
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <Mail size={15} className="text-[#9E1B24]" />
                  cskh@skybox.vn
                </span>
                <span className="inline-flex items-center gap-2 text-[#52525B]">
                  <MapPin size={15} className="text-[#9E1B24]" />
                  42 Xuân Thủy, Thủ Đức &amp; 18 Tràng Tiền, Hà Nội
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/chon-theo-dang"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#111111]/20 px-5 py-2.5 text-sm font-semibold text-[#111111] transition-colors hover:border-[#111111]"
              >
                <span>{t('Thử đo dáng chọn size', 'Try Size Guide')}</span>
              </Link>
              <Link
                to="/gia-treo"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E1B24]"
              >
                <span>{t('Mua sắm ngay', 'Shop Racks Now')}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
