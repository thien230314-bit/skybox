import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { GARMENTS, formatVND } from '../../data/atelierData';
import { getBaseGarmentId } from '../../utils/variantHelper';

interface SeoMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const STATIC_ROUTE_META: Record<string, SeoMeta> = {
  '/': {
    title: 'Skybox — Thời Trang Đương Đại Chuẩn Dáng Việt',
    description:
      'Cửa hàng thời trang Skybox tại Sài Gòn & Hà Nội. Chọn đồ trực quan trên giá treo 2 tầng, phối sẵn cả bộ và gợi ý size theo số đo bụng, eo, bàn chân.',
  },
  '/san-pham': {
    title: 'Kệ Trưng Bày Nam, Nữ & Unisex | Skybox',
    description:
      'Chọn đồ trực tiếp trên 13 kệ trưng bày Nam, Nữ và Unisex: Áo sơ mi, Thun 280G, Hoodie 480G, Đầm lụa, Chân váy và Quần Palazzo nữ.',
  },
  '/ao': {
    title: 'Kệ Áo Nam, Nữ & Unisex | Skybox',
    description:
      'Kệ trưng bày Áo Sơ Mi, Áo Thun, Nỉ Cardigan, Hoodie 480G và Áo Khoác dành cho Nam và Nữ.',
  },
  '/quan': {
    title: 'Kệ Quần Dài & Chân Váy | Skybox',
    description:
      'Kệ trưng bày Quần Tây, Jeans, Cargo Nam và Quần Palazzo Cạp Cao, Chân Váy Midi Nữ.',
  },
  '/gia-treo': {
    title: 'Giá Treo Cửa Hàng Nam & Nữ | Skybox',
    description:
      'Trải nghiệm 13 kệ trưng bày trực quan với đầy đủ phom Nam, phom Nữ, Đầm lụa, Chân váy và thiết kế Unisex Nam & Nữ đều mặc được.',
  },
  '/day-phoi': {
    title: 'Dây Trưng Bày Studio Collection | Skybox',
    description:
      'Không gian trưng bày treo cáp đặc trưng của Skybox tại Sài Gòn & Hà Nội, lướt xem từng thiết kế chính diện theo thời gian thực.',
  },
  '/giay': {
    title: 'Giày Sneaker & Phom Chân Bè Việt | Skybox',
    description:
      'Bộ sưu tập 6 mẫu giày Sneaker Skybox Studio từ EU 38 đến EU 46, tối ưu độ rộng bàn chân và gợi ý chọn size chính xác.',
  },
  '/lookbook': {
    title: 'Góc Phối Đồ Lookbook Thu Đông 2026 | Skybox',
    description:
      'Xem 10 bản phối hoàn chỉnh cho Nam & Nữ từ áo, đầm, quần đến giày Sneaker của Skybox và thêm cả bộ vào giỏ hàng chỉ trong một chạm.',
  },
  '/chon-theo-dang': {
    title: 'Chọn Đồ Theo Số Đo Cơ Thể | Skybox',
    description:
      'Nhập số đo vòng ngực, bụng, eo và cỡ chân để Skybox đề xuất đúng size áo (S–XL), size quần (28–34) và cỡ giày phù hợp nhất cho vóc dáng Việt.',
  },
  '/ve-skybox': {
    title: 'Về Skybox & Hệ Thống Cửa Hàng | Skybox',
    description:
      'Câu chuyện thương hiệu thời trang tối giản Skybox tại Thảo Điền TP.HCM & Hoàn Kiếm Hà Nội. Đặt lịch stylist tư vấn thử đồ 1-1 miễn phí.',
  },
  '/ve-aurelia': {
    title: 'Về Skybox & Hệ Thống Cửa Hàng | Skybox',
    description:
      'Câu chuyện thương hiệu thời trang tối giản Skybox tại Thảo Điền TP.HCM & Hoàn Kiếm Hà Nội. Đặt lịch stylist tư vấn thử đồ 1-1 miễn phí.',
  },
  '/chinh-sach': {
    title: 'Chính Sách Đổi Trả, Vận Chuyển & Bảo Mật | Skybox',
    description:
      'Thông tin minh bạch về đổi size 14 ngày tận nhà, giao hỏa tốc 2 giờ nội thành, các phương thức thanh toán và chính sách bảo mật dữ liệu tại Skybox.',
  },
  '/thanh-toan': {
    title: 'Thanh Toán Đơn Hàng | Skybox',
    description: 'Hoàn tất đặt hàng tại Skybox với VietQR, COD đồng kiểm hoặc thẻ quốc tế.',
    noindex: true,
  },
};

export function RouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    let meta: SeoMeta | undefined = STATIC_ROUTE_META[pathname];

    if (!meta && pathname.startsWith('/san-pham/')) {
      const slug = getBaseGarmentId(pathname.replace('/san-pham/', ''));
      const garment = GARMENTS.find((g) => g.id === slug);
      if (garment) {
        meta = {
          title: `${garment.name} (${formatVND(garment.price)}) | Skybox`,
          description: `${garment.name} — ${garment.fabricNote}. Xem nhiều màu, kiểm tra size còn hàng và nhận tư vấn dáng người tại Skybox.`,
        };
      } else {
        meta = {
          title: 'Không Tìm Thấy Sản Phẩm | Skybox',
          description: 'Sản phẩm bạn tìm kiếm hiện không tồn tại hoặc đã ngừng kinh doanh.',
          noindex: true,
        };
      }
    }

    if (!meta) {
      meta = {
        title: '404 — Không Tìm Thấy Trang | Skybox',
        description: 'Đường dẫn bạn truy cập không tồn tại trên hệ thống Skybox.',
        noindex: true,
      };
    }

    document.title = meta.title;

    let descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!descEl) {
      descEl = document.createElement('meta');
      descEl.name = 'description';
      document.head.appendChild(descEl);
    }
    descEl.content = meta.description;

    const canonicalHref = `https://skybox.vn${pathname === '/' ? '/' : pathname}`;
    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalHref;

    let robotsEl = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (meta.noindex) {
      if (!robotsEl) {
        robotsEl = document.createElement('meta');
        robotsEl.name = 'robots';
        document.head.appendChild(robotsEl);
      }
      robotsEl.content = 'noindex, follow';
    } else if (robotsEl) {
      robotsEl.content = 'index, follow';
    }
  }, [pathname]);

  return null;
}
