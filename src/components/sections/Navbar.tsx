import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth, getUserInitials } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SearchModal } from '../ui/SearchModal';

export function Navbar() {
  const { pathname, search } = useLocation();
  const { totalCount, openCart, cartPulse } = useCart();
  const { wishlistIds, openWishlist } = useWishlist();
  const { isDark, toggleTheme } = useTheme();
  const { user, openAuthModal, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [themeBurstKey, setThemeBurstKey] = useState(0);

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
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

  const handleToggleThemeAnimated = () => {
    setThemeBurstKey((k) => k + 1);
    toggleTheme();
  };

  return (
    <>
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
                return (
                  <Link
                    key={item.id}
                    to={item.to}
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
                      className={`relative z-10 transition-colors ${
                        active
                          ? 'font-semibold text-white dark:!text-[#111111]'
                          : 'text-[#52525B] hover:text-[#111111] dark:text-[#A1A1AA] dark:hover:text-white'
                      }`}
                    >
                      {item.label}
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
              <button
                type="button"
                onClick={openWishlist}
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
              </button>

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
