import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import {
  Menu,
  X,
  ShoppingBag,
  Search,
  Heart,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth, getUserInitials } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SearchModal } from '../ui/SearchModal';
import { GARMENTS, SNEAKERS, formatVND } from '../../data/atelierData';
import { localizeCatalogText } from '../../utils/catalogI18n';

type MegaMenuKey = 'nam' | 'nu' | 'giay' | null;

export function Navbar() {
  const { pathname, search } = useLocation();
  const { totalCount, openCart, cartPulse } = useCart();
  const { wishlistIds, openWishlist, wishlistPulse } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const { user, openAuthModal, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [themeBurstKey, setThemeBurstKey] = useState(0);
  const [activeMegaMenu, setActiveMegaMenu] = useState<MegaMenuKey>(null);
  const closeMegaTimerRef = useRef<number | null>(null);

  const openMegaMenu = (key: Exclude<MegaMenuKey, null>) => {
    if (closeMegaTimerRef.current !== null) {
      window.clearTimeout(closeMegaTimerRef.current);
      closeMegaTimerRef.current = null;
    }
    setActiveMegaMenu(key);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeMegaTimerRef.current !== null) {
      window.clearTimeout(closeMegaTimerRef.current);
    }
    closeMegaTimerRef.current = window.setTimeout(() => {
      setActiveMegaMenu(null);
      closeMegaTimerRef.current = null;
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (closeMegaTimerRef.current !== null) {
        window.clearTimeout(closeMegaTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setActiveMegaMenu(null);
  }, [pathname, search]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 18);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
        setActiveMegaMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const RETAIL_NAV_ITEMS = [
    { id: 'trang-chu', label: t('Trang chủ', 'Home'), to: '/' },
    { id: 'nam', label: t('Đồ Nam', 'Men'), to: '/gia-treo?gioi-tinh=nam' },
    { id: 'nu', label: t('Đồ Nữ', 'Women'), to: '/gia-treo?gioi-tinh=nu' },
    { id: 'giay', label: t('Giày', 'Shoes'), to: '/giay' },
    { id: 'phoi-do', label: t('Phối đồ', 'Lookbook'), to: '/lookbook' },
    { id: 'do-size', label: t('Lựa size', 'Size Guide'), to: '/chon-theo-dang' },
  ];

  const menFeatured = useMemo(() => {
    const targetGroups = ['so-mi', 'hoodie', 'ao-khoac', 'quan-dai'] as const;
    const picked = targetGroups
      .map((grp) => GARMENTS.find((g) => g.rackGroup === grp))
      .filter((g): g is (typeof GARMENTS)[number] => Boolean(g));
    if (picked.length === 4) return picked;
    const fallback = GARMENTS.filter((g) => g.gender === 'nam' || g.gender === 'unisex');
    for (const item of fallback) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.id === item.id)) picked.push(item);
    }
    return picked.slice(0, 4);
  }, []);

  const womenFeatured = useMemo(() => {
    const targetGroups = ['nu-so-mi', 'nu-len-khoac', 'nu-dam', 'nu-quan-dai'] as const;
    const picked = targetGroups
      .map((grp) => GARMENTS.find((g) => g.rackGroup === grp))
      .filter((g): g is (typeof GARMENTS)[number] => Boolean(g));
    if (picked.length === 4) return picked;
    const fallback = GARMENTS.filter((g) => g.gender === 'nu');
    for (const item of fallback) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.id === item.id)) picked.push(item);
    }
    return picked.slice(0, 4);
  }, []);

  const menTabs = [
    { label: t('Sơ mi Nam', 'Men Shirts'), to: '/gia-treo?gioi-tinh=nam&ke=so-mi' },
    { label: t('Áo Thun & Phông', 'Tees'), to: '/gia-treo?gioi-tinh=nam&ke=thun-ni' },
    { label: t('Áo Nỉ Sweatshirt', 'Sweatshirts'), to: '/gia-treo?gioi-tinh=nam&ke=ni-cardigan' },
    { label: t('Áo Hoodie 480G', '480G Hoodies'), to: '/gia-treo?gioi-tinh=nam&ke=hoodie' },
    { label: t('Áo Khoác Nam', 'Men Jackets'), to: '/gia-treo?gioi-tinh=nam&ke=ao-khoac' },
    { label: t('Quần Tây & Kaki', 'Trousers & Chinos'), to: '/gia-treo?gioi-tinh=nam&ke=quan-dai' },
    { label: t('Quần Jeans & Cargo', 'Jeans & Cargo'), to: '/gia-treo?gioi-tinh=nam&ke=jeans-cargo' },
    { label: t('Quần Short Ngắn', 'Shorts'), to: '/gia-treo?gioi-tinh=nam&ke=quan-short' },
  ];

  const womenTabs = [
    { label: t('Sơ mi & Áo Kiểu', 'Blouses & Shirts'), to: '/gia-treo?gioi-tinh=nu&ke=nu-so-mi' },
    { label: t('Cardigan Len Nữ', 'Knit Cardigans'), to: '/gia-treo?gioi-tinh=nu&ke=nu-len-khoac' },
    { label: t('Đầm & Váy Liền', 'Dresses'), to: '/gia-treo?gioi-tinh=nu&ke=nu-dam' },
    { label: t('Chân Váy Midi', 'Midi Skirts'), to: '/gia-treo?gioi-tinh=nu&ke=nu-chan-vay' },
    { label: t('Quần Dài Palazzo', 'Palazzo Pants'), to: '/gia-treo?gioi-tinh=nu&ke=nu-quan-dai' },
    { label: t('Áo Thun Unisex', 'Unisex Tees'), to: '/gia-treo?gioi-tinh=nu&ke=thun-ni' },
    { label: t('Áo Hoodie 480G', '480G Hoodies'), to: '/gia-treo?gioi-tinh=nu&ke=hoodie' },
  ];

  const shoeQuickLinks = [
    { label: t('Vòng cung 3D Sneaker', '3D Sneaker Arc'), to: '/giay' },
    { label: t('Đo chiều dài & bề ngang chân', 'Foot Measurement Guide'), to: '/chon-theo-dang?vung=foot' },
    { label: t('Phối đồ cùng Sneaker', 'Style with Sneakers'), to: '/lookbook' },
  ];

  const params = new URLSearchParams(search);
  const currentGender = params.get('gioi-tinh') ?? '';

  const isRackRoute =
    pathname === '/gia-treo' || pathname === '/san-pham' || pathname === '/ao' || pathname === '/quan';

  const isNavItemActive = (id: string) => {
    if (id === 'trang-chu') return pathname === '/';
    if (id === 'nam') return isRackRoute && currentGender === 'nam';
    if (id === 'nu') return isRackRoute && currentGender === 'nu';
    if (id === 'giay') return pathname === '/giay';
    if (id === 'phoi-do') return pathname === '/lookbook';
    if (id === 'do-size') return pathname === '/chon-theo-dang';
    return false;
  };

  const handleToggleThemeAnimated = (e: MouseEvent<HTMLButtonElement>) => {
    setThemeBurstKey((k) => k + 1);
    toggleTheme(e.currentTarget);
  };

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        data-testid="scroll-progress-bar"
        style={{ scaleX: scrollScaleX }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-[#9E1B24]/90"
      />
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 md:px-2.5 md:pt-3 lg:px-5 lg:pt-3.5 xl:px-8 xl:pt-4">
        <div
          className={`pointer-events-auto relative mx-auto transition-all duration-300 ${
            'border-b border-[#111111]/10 bg-white/95 backdrop-blur-md md:max-w-[1440px] md:rounded-full md:border md:bg-white/90 md:backdrop-blur-xl xl:max-w-[1540px] ' +
            (scrolled || mobileMenuOpen
              ? 'md:border-[#111111]/14 md:shadow-[0_14px_38px_rgba(17,17,17,0.1)]'
              : 'md:border-[#111111]/10 md:shadow-[0_8px_28px_rgba(17,17,17,0.06)]')
          }`}
        >
          <nav
            aria-label={t('Điều hướng chính', 'Main navigation')}
            className="mx-auto flex h-[56px] max-w-[1540px] items-center justify-between gap-0.5 px-1.5 sm:px-3.5 md:h-[62px] md:gap-1.5 md:px-3 lg:h-[68px] lg:gap-2 lg:px-4 xl:h-[72px] xl:gap-4 xl:px-6"
          >
            {/* Left: Hamburger ONLY on mobile (< 768px) + Brand Wordmark */}
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
              <button
                type="button"
                aria-label={mobileMenuOpen ? t('Đóng menu', 'Close menu') : t('Mở menu', 'Open menu')}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="-ml-0.5 flex h-8 w-8 items-center justify-center rounded-full text-[#111111] transition-transform active:scale-95 sm:h-9 sm:w-9 md:hidden"
              >
                {mobileMenuOpen ? <X size={19} strokeWidth={1.7} /> : <Menu size={19} strokeWidth={1.7} />}
              </button>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 font-display text-[13.5px] font-extrabold tracking-[0.04em] text-[#111111] transition-opacity hover:opacity-80 sm:text-base md:text-[15px] lg:text-[17px] xl:text-[20px]"
              >
                <span>SKYBOX</span>
                <span className="hidden rounded-full bg-[#9E1B24]/10 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-[#9E1B24] xl:inline-block">
                  ’26
                </span>
              </Link>
            </div>

            {/* Center: Full Horizontal Desktop Navbar visible from md (>= 768px) */}
            <div className="hidden items-center gap-0.5 rounded-full bg-[#F4F4F5]/90 p-0.5 dark:bg-[#1D1D24] md:flex lg:gap-1 lg:p-1 xl:gap-1.5 xl:p-1.5">
              {RETAIL_NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item.id);
                const hasMega = item.id === 'nam' || item.id === 'nu' || item.id === 'giay';
                const megaOpen = activeMegaMenu === item.id;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onMouseEnter={() => {
                      if (hasMega) {
                        openMegaMenu(item.id as Exclude<MegaMenuKey, null>);
                      } else {
                        setActiveMegaMenu(null);
                      }
                    }}
                    onMouseLeave={() => {
                      if (hasMega) scheduleCloseMegaMenu();
                    }}
                    onClick={() => setActiveMegaMenu(null)}
                    className="relative inline-flex items-center whitespace-nowrap rounded-full px-2 py-1.5 text-[11px] font-medium transition-colors lg:px-3 lg:py-1.5 lg:text-[12.5px] xl:px-4 xl:py-2 xl:text-[13.5px]"
                  >
                    {active && (
                      <motion.span
                        layoutId="navActivePill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#111111] shadow-sm dark:bg-[#F4F4F5]"
                      />
                    )}
                    <span
                      className={`relative z-10 inline-flex items-center gap-1 transition-colors ${
                        active
                          ? 'font-semibold text-white dark:!text-[#111111]'
                          : 'text-[#52525B] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {hasMega && (
                        <ChevronDown
                          size={12}
                          strokeWidth={2}
                          className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
                        />
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Right: Search + Animated VI/EN + Animated Light/Dark + Wishlist + Cart Icon(count) + Round Avatar */}
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1 lg:gap-1.5 xl:gap-2.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t('Tìm kiếm sản phẩm', 'Search products')}
                className="hidden h-9 w-9 items-center justify-center rounded-full text-[#111111] transition-all hover:bg-[#F4F4F5] active:scale-95 dark:text-[#F4F4F5] dark:hover:bg-[#22222A] lg:inline-flex lg:bg-[#F4F4F5] lg:dark:bg-[#22222A] xl:h-10 xl:w-10"
              >
                <Search size={16} strokeWidth={1.8} />
              </button>

              {/* Animated Bilingual Toggle (VI / EN) */}
              <button
                type="button"
                onClick={toggleLang}
                aria-label={t('Chuyển ngôn ngữ sang Tiếng Anh', 'Switch language to Vietnamese')}
                title={t('Ngôn ngữ: Tiếng Việt / English', 'Language: EN / VI')}
                className="relative inline-flex h-8 items-center rounded-full border border-[#111111]/12 bg-[#F4F4F5] p-0.5 text-[9.5px] font-bold tracking-wide text-[#111111] transition-colors hover:border-[#111111]/25 active:scale-95 dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5] lg:h-9 lg:text-[10.5px] xl:h-10 xl:text-[11px]"
              >
                {(['vi', 'en'] as const).map((code) => {
                  const selected = lang === code;
                  return (
                    <span
                      key={code}
                      className="relative inline-flex h-full items-center justify-center px-1.5 uppercase lg:px-2 xl:px-2.5"
                    >
                      {selected && (
                        <motion.span
                          layoutId="navbarLangThumb"
                          transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#111111] shadow-2xs dark:bg-[#F4F4F5]"
                        />
                      )}
                      <motion.span
                        animate={{ scale: selected ? 1.04 : 0.96 }}
                        transition={{ duration: 0.18 }}
                        className={`relative z-10 transition-colors ${
                          selected ? 'text-white dark:!text-[#111111]' : 'text-[#6B7280] dark:text-[#A1A1AA]'
                        }`}
                      >
                        {code}
                      </motion.span>
                    </span>
                  );
                })}
              </button>

              {/* Animated Light / Dark Switcher with Sun/Moon Spring Flip + Pulse Glow */}
              <button
                type="button"
                onClick={handleToggleThemeAnimated}
                aria-label={
                  isDark
                    ? t('Chuyển sang giao diện Sáng', 'Switch to Light Mode')
                    : t('Chuyển sang giao diện Tối', 'Switch to Dark Mode')
                }
                title={isDark ? t('Chế độ Tối', 'Dark mode') : t('Chế độ Sáng', 'Light mode')}
                className="relative inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#111111]/12 bg-[#F4F4F5] text-[#111111] transition-colors hover:border-[#111111]/30 active:scale-90 dark:border-white/15 dark:bg-[#1D1D24] lg:h-9 lg:w-9 xl:h-10 xl:w-10"
              >
                <motion.span
                  key={`burst-${themeBurstKey}`}
                  initial={{ scale: 0.2, opacity: 0.7 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ duration: 0.48, ease: 'easeOut' }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-[#9E1B24]/30"
                />
                <AnimatePresence mode="popLayout" initial={false}>
                  {isDark ? (
                    <motion.span
                      key="sun-icon"
                      initial={{ rotate: -65, scale: 0.6, opacity: 0.25 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={{ rotate: 65, scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="flex items-center justify-center text-[#FBBF24]"
                    >
                      <Sun size={16} strokeWidth={2.1} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon-icon"
                      initial={{ rotate: 65, scale: 0.6, opacity: 0.25 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={{ rotate: -65, scale: 0.6, opacity: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="flex items-center justify-center"
                    >
                      <Moon size={16} strokeWidth={1.9} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Wishlist Heart Button (requires auth when clicked) */}
              <motion.button
                key={`wish-btn-${wishlistPulse}`}
                data-wishlist-target="true"
                type="button"
                onClick={openWishlist}
                initial={wishlistPulse > 0 ? { scale: 1.32 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 14 }}
                aria-label={t(`Yêu thích (${wishlistIds.length})`, `Wishlist (${wishlistIds.length})`)}
                className="relative inline-flex h-8 min-w-[28px] items-center justify-center gap-0.5 rounded-full px-0.5 text-[11px] font-medium text-[#111111] transition-all hover:bg-[#F4F4F5] active:scale-95 dark:text-[#F4F4F5] dark:hover:bg-[#1D1D24] sm:px-1.5 sm:text-xs lg:h-9 lg:min-w-[36px] xl:h-10 xl:min-w-[40px]"
              >
                <Heart
                  size={15}
                  strokeWidth={1.8}
                  className={wishlistIds.length > 0 ? 'fill-[#9E1B24] text-[#9E1B24]' : ''}
                />
                {wishlistIds.length > 0 && (
                  <span className="text-[11px] font-bold tabular-nums text-[#9E1B24]">
                    {wishlistIds.length}
                  </span>
                )}
              </motion.button>

              {/* Cart Button: ONLY ShoppingBag Icon + (count) */}
              <motion.button
                key={`cart-btn-${cartPulse}`}
                data-cart-target="true"
                type="button"
                onClick={openCart}
                initial={cartPulse > 0 ? { scale: 1.18 } : false}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                aria-label={t(`Giỏ hàng (${totalCount})`, `Cart (${totalCount})`)}
                className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full bg-[#111111] px-2 text-[11px] font-bold text-white shadow-sm transition-all hover:bg-[#9E1B24] active:scale-95 dark:bg-[#F4F4F5] dark:!text-[#111111] dark:hover:bg-[#9E1B24] dark:hover:!text-white sm:px-2.5 sm:text-[12px] lg:h-9 lg:px-3 lg:text-[12.5px] xl:h-10 xl:gap-1.5 xl:px-4 xl:text-[13px]"
              >
                <ShoppingBag size={14} strokeWidth={1.9} />
                <span className="tabular-nums">({totalCount})</span>
              </motion.button>

              {/* Circular Account Avatar Right After Cart Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      openAuthModal('login');
                    } else {
                      setAccountMenuOpen((v) => !v);
                    }
                  }}
                  aria-label={
                    user
                      ? t(`Tài khoản: ${user.name}`, `Account: ${user.name}`)
                      : t('Đăng nhập / Đăng ký tài khoản', 'Sign in / Register')
                  }
                  aria-expanded={user ? accountMenuOpen : undefined}
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold transition-all active:scale-95 sm:text-xs lg:h-9 lg:w-9 xl:h-10 xl:w-10 ${
                    user
                      ? 'bg-[#9E1B24] text-white shadow-sm ring-2 ring-white hover:opacity-90'
                      : 'border border-[#111111]/15 bg-[#F4F4F5] text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white dark:border-white/15 dark:bg-[#1D1D24] dark:text-[#F4F4F5]'
                  }`}
                >
                  {user ? (
                    <span>{getUserInitials(user.name)}</span>
                  ) : (
                    <User size={15} strokeWidth={1.8} />
                  )}
                </button>

                {/* Signed-in Circular Avatar Popover Menu */}
                <AnimatePresence>
                  {user && accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 rounded-2xl border border-[#111111]/12 bg-white p-3.5 text-[#111111] shadow-xl"
                    >
                      <div className="flex items-center gap-2.5 border-b border-[#111111]/10 pb-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#9E1B24] text-xs font-bold text-white">
                          {getUserInitials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#111111]">{user.name}</p>
                          <p className="truncate text-[11px] text-[#6B7280]">{user.email}</p>
                        </div>
                      </div>

                      <div className="mt-2.5 space-y-1 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            openWishlist();
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 font-medium text-[#111111] transition-colors hover:bg-[#F4F4F5]"
                        >
                          <span>{t('Tủ đồ yêu thích', 'Saved Wishlist')}</span>
                          <span className="font-bold text-[#9E1B24]">({wishlistIds.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setAccountMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 font-medium text-[#9E1B24] transition-colors hover:bg-[#F4F4F5]"
                        >
                          <LogOut size={13} />
                          <span>{t('Đăng xuất', 'Sign out')}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </nav>

          {/* Desktop Hover Mega-Dropdown for Đồ Nam / Đồ Nữ / Giày */}
          <AnimatePresence>
            {activeMegaMenu && (
              <motion.div
                key={`mega-${activeMegaMenu}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => {
                  if (closeMegaTimerRef.current !== null) {
                    window.clearTimeout(closeMegaTimerRef.current);
                    closeMegaTimerRef.current = null;
                  }
                }}
                onMouseLeave={scheduleCloseMegaMenu}
                className="absolute inset-x-0 top-full z-40 hidden pt-2.5 md:block"
              >
                <div className="mx-auto max-w-[1040px] rounded-3xl border border-[#111111]/12 bg-white/98 p-5 text-[#111111] shadow-[0_24px_60px_rgba(17,17,17,0.14)] backdrop-blur-2xl dark:border-white/15 dark:bg-[#15151A]/98 dark:text-[#F4F4F5]">
                  {(activeMegaMenu === 'nam' || activeMegaMenu === 'nu') && (
                    <div className="grid grid-cols-12 gap-5">
                      <div className="col-span-4 flex flex-col justify-between border-r border-[#111111]/10 pr-5 dark:border-white/10">
                        <div>
                          <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9E1B24]">
                            {activeMegaMenu === 'nam'
                              ? t('Danh mục Đồ Nam', 'Men Categories')
                              : t('Danh mục Đồ Nữ', 'Women Categories')}
                          </p>
                          <div className="grid grid-cols-1 gap-1">
                            {(activeMegaMenu === 'nam' ? menTabs : womenTabs).map((tab) => (
                              <Link
                                key={tab.to}
                                to={tab.to}
                                onClick={() => setActiveMegaMenu(null)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F4F4F5] hover:text-[#9E1B24] dark:text-[#F4F4F5] dark:hover:bg-[#1D1D24]"
                              >
                                <span>{tab.label}</span>
                                <ArrowRight size={12} className="opacity-45" />
                              </Link>
                            ))}
                          </div>
                        </div>

                        <Link
                          to={
                            activeMegaMenu === 'nam'
                              ? '/gia-treo?gioi-tinh=nam'
                              : '/gia-treo?gioi-tinh=nu'
                          }
                          onClick={() => setActiveMegaMenu(null)}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] underline underline-offset-4 transition-colors hover:text-[#9E1B24] dark:text-[#F4F4F5]"
                        >
                          <span>
                            {activeMegaMenu === 'nam'
                              ? t('Xem tất cả Đồ Nam', 'View all Men')
                              : t('Xem tất cả Đồ Nữ', 'View all Women')}
                          </span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>

                      <div className="col-span-8">
                        <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6B7280] dark:text-[#A1A1AA]">
                          {t('Thiết kế nổi bật', 'Featured Designs')}
                        </p>
                        <div className="grid grid-cols-4 gap-3">
                          {(activeMegaMenu === 'nam' ? menFeatured : womenFeatured).map((g) => (
                            <Link
                              key={g.id}
                              to={`/san-pham/${g.id}`}
                              onClick={() => setActiveMegaMenu(null)}
                              className="group flex flex-col rounded-2xl border border-[#111111]/8 bg-[#FAFAFA] p-2.5 transition-all hover:-translate-y-0.5 hover:border-[#111111]/25 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-[#1D1D24] dark:hover:border-white/25"
                            >
                              <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl bg-[#F5F5F4] dark:bg-[#15151A]">
                                <img
                                  src={g.cutout.cutoutUrl || g.angles[0]?.src}
                                  alt={g.name}
                                  className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                                />
                              </div>
                              <p className="mt-2 truncate text-xs font-semibold text-[#111111] dark:text-[#F4F4F5]">
                                {localizeCatalogText(g.name, lang)}
                              </p>
                              <p className="truncate text-[10.5px] text-[#6B7280] dark:text-[#A1A1AA]">
                                {localizeCatalogText(g.colorway, lang)}
                              </p>
                              <p className="mt-1 text-xs font-bold tabular-nums text-[#111111] dark:text-white">
                                {formatVND(g.price)}
                              </p>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeMegaMenu === 'giay' && (
                    <div className="grid grid-cols-12 gap-5">
                      <div className="col-span-3 flex flex-col justify-between border-r border-[#111111]/10 pr-4 dark:border-white/10">
                        <div>
                          <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9E1B24]">
                            {t('Khám phá Giày', 'Explore Sneakers')}
                          </p>
                          <div className="space-y-1">
                            {shoeQuickLinks.map((ql) => (
                              <Link
                                key={ql.to}
                                to={ql.to}
                                onClick={() => setActiveMegaMenu(null)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F4F4F5] hover:text-[#9E1B24] dark:text-[#F4F4F5] dark:hover:bg-[#1D1D24]"
                              >
                                <span>{ql.label}</span>
                                <ArrowRight size={12} className="shrink-0 opacity-45" />
                              </Link>
                            ))}
                          </div>
                        </div>

                        <Link
                          to="/giay"
                          onClick={() => setActiveMegaMenu(null)}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] underline underline-offset-4 transition-colors hover:text-[#9E1B24] dark:text-[#F4F4F5]"
                        >
                          <span>{t('Mở vòng cung Sneaker', 'Open Sneaker Arc')}</span>
                          <ArrowRight size={13} />
                        </Link>
                      </div>

                      <div className="col-span-9">
                        <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6B7280] dark:text-[#A1A1AA]">
                          {t(`Bộ sưu tập Sneaker (${SNEAKERS.length})`, `Sneaker Collection (${SNEAKERS.length})`)}
                        </p>
                        <div className="grid grid-cols-3 gap-2.5">
                          {SNEAKERS.map((s) => (
                            <Link
                              key={s.id}
                              to="/giay"
                              onClick={() => setActiveMegaMenu(null)}
                              className="group flex items-center gap-3 rounded-2xl border border-[#111111]/8 bg-[#FAFAFA] p-2.5 transition-all hover:border-[#111111]/25 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-[#1D1D24] dark:hover:border-white/25"
                            >
                              <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F5F5F4] dark:bg-[#15151A]">
                                <img
                                  src={s.cutoutUrl}
                                  alt={s.name}
                                  className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-bold uppercase text-[#111111] dark:text-[#F4F4F5]">
                                  {s.name}
                                </p>
                                <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#9E1B24]">
                                  {formatVND(s.price)}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </header>

      {/* Mobile Drawer ONLY (< 768px) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[59px] z-40 max-h-[82vh] overflow-y-auto rounded-b-3xl border-b border-[#111111]/12 bg-white/98 px-5 py-5 text-[#111111] shadow-xl backdrop-blur-xl md:hidden"
          >
            <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-[#F4F4F5] px-3.5 py-2.5 text-xs font-medium text-[#52525B]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="inline-flex items-center gap-1.5 font-semibold text-[#111111]"
              >
                <Search size={14} />
                <span>{t('Tìm sản phẩm...', 'Search...')}</span>
              </button>
              {!user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="rounded-full bg-[#111111] px-3 py-1 text-[11px] font-semibold text-white"
                >
                  {t('Đăng nhập / Đăng ký', 'Sign in')}
                </button>
              ) : (
                <span className="font-bold text-[#9E1B24]">{user.name}</span>
              )}
            </div>

            <div className="divide-y divide-[#111111]/8">
              {[
                { label: t('Trang chủ', 'Home'), to: '/' },
                { label: t('Đồ Nam', 'Men'), to: '/gia-treo?gioi-tinh=nam' },
                { label: t('Đồ Nữ', 'Women'), to: '/gia-treo?gioi-tinh=nu' },
                { label: t('Giày', 'Shoes'), to: '/giay' },
                { label: t('Phối đồ', 'Lookbook'), to: '/lookbook' },
                { label: t('Lựa size', 'Size Guide'), to: '/chon-theo-dang' },
                { label: t('Chính sách & Bảo hành', 'Policies & Warranty'), to: '/chinh-sach' },
                { label: t('Hệ thống cửa hàng Skybox', 'Skybox Flagships'), to: '/ve-skybox' },
              ].map((item) => (
                <Link
                  key={item.to + item.label}
                  to={item.to}
                  className="flex min-h-[44px] items-center justify-between py-2.5 text-sm font-medium text-[#111111] transition-colors hover:text-[#9E1B24]"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-[#9CA3AF]">→</span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
