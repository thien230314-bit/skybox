import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShoppingBag } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section className="flex min-h-[78vh] flex-col items-center justify-center bg-white px-5 pb-20 pt-28 text-center text-[#111111]">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/15 bg-[#F5F5F4] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
        <Compass size={13} />
        Lỗi 404
      </span>

      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
        Không tìm thấy trang bạn yêu cầu
      </h1>

      <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#6B7280] sm:text-base">
        Đường dẫn có thể đã thay đổi hoặc sản phẩm đã kết thúc mở bán. Bạn có thể quay về trang chủ hoặc khám phá bộ sưu tập mới nhất tại cửa hàng Skybox.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#111111]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#111111] transition-colors hover:border-[#111111]"
        >
          <ArrowLeft size={15} />
          <span>Về trang chủ</span>
        </Link>
        <Link
          to="/san-pham"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#111111] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E1B24]"
        >
          <ShoppingBag size={15} />
          <span>Xem tất cả sản phẩm</span>
        </Link>
      </div>
    </section>
  );
}
