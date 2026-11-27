import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { CursorProvider } from './context/CursorContext';
import { CartProvider, useCart } from './context/CartContext';
import { WishlistProvider, useWishlist } from './context/WishlistContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { useLenis } from './hooks/useLenis';
import { Garment } from './types/atelier';
import { Preloader } from './components/motion/Preloader';
import { FlyToCartOverlay } from './components/motion/FlyToCartOverlay';
import { FlyToWishlistOverlay } from './components/motion/FlyToWishlistOverlay';
import { Navbar } from './components/sections/Navbar';
import { Footer } from './components/sections/Footer';
import { QuickViewModal } from './components/ui/QuickViewModal';
import { CartDrawer } from './components/ui/CartDrawer';
import { WishlistDrawer } from './components/ui/WishlistDrawer';
import { AuthModal } from './components/ui/AuthModal';
import { FloatingContactCta } from './components/ui/FloatingContactCta';
import { RouteSkeleton } from './components/ui/PageSkeletons';
import { RouteSeo } from './components/seo/RouteSeo';

const ROUTE_LOADERS = {
  home: () => import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
  product: () => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
  rack: () => import('./pages/RackPage').then((m) => ({ default: m.RackPage })),
  clothesLine: () => import('./pages/ClothesLinePage').then((m) => ({ default: m.ClothesLinePage })),
  lookbook: () => import('./pages/LookbookPage').then((m) => ({ default: m.LookbookPage })),
  shoe: () => import('./pages/ShoeArcPage').then((m) => ({ default: m.ShoeArcPage })),
  bodyFit: () => import('./pages/BodyFitPage').then((m) => ({ default: m.BodyFitPage })),
  about: () => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
  checkout: () => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
  policy: () => import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage })),
  notFound: () => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
};

function preloadRouteChunk(path: string) {
  if (path === '/') return ROUTE_LOADERS.home();
  if (path === '/gia-treo' || path === '/san-pham' || path === '/ao' || path === '/quan') {
    return ROUTE_LOADERS.rack();
  }
  if (path === '/day-phoi') return ROUTE_LOADERS.clothesLine();
  if (path === '/lookbook') return ROUTE_LOADERS.lookbook();
  if (path === '/giay') return ROUTE_LOADERS.shoe();
  if (path === '/chon-theo-dang') return ROUTE_LOADERS.bodyFit();
  if (path.startsWith('/san-pham/')) return ROUTE_LOADERS.product();
  if (path === '/ve-skybox' || path === '/ve-aurelia') return ROUTE_LOADERS.about();
  if (path === '/chinh-sach') return ROUTE_LOADERS.policy();
  if (path === '/thanh-toan') return ROUTE_LOADERS.checkout();
  return ROUTE_LOADERS.notFound();
}

const HomePage = lazy(ROUTE_LOADERS.home);
const ProductDetailPage = lazy(ROUTE_LOADERS.product);
const RackPage = lazy(ROUTE_LOADERS.rack);
const ClothesLinePage = lazy(ROUTE_LOADERS.clothesLine);
const LookbookPage = lazy(ROUTE_LOADERS.lookbook);
const ShoeArcPage = lazy(ROUTE_LOADERS.shoe);
const BodyFitPage = lazy(ROUTE_LOADERS.bodyFit);
const AboutPage = lazy(ROUTE_LOADERS.about);
const CheckoutPage = lazy(ROUTE_LOADERS.checkout);
const PolicyPage = lazy(ROUTE_LOADERS.policy);
const NotFoundPage = lazy(ROUTE_LOADERS.notFound);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AtelierShell() {
  const { pathname } = useLocation();
  const { isOpen: cartOpen, lastRemovedLabel, undoLastRemove, dismissToast } = useCart();
  const { isOpen: wishlistOpen } = useWishlist();
  const { isAuthModalOpen } = useAuth();
  const { t } = useLanguage();

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [quickView, setQuickView] = useState<{ garment: Garment; loupe: boolean } | null>(null);
  const [routeLoading, setRouteLoading] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const firstMountRef = useRef(true);

  useEffect(() => {
    void preloadRouteChunk(pathname);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRouteLoading(false);
      return;
    }

    setRouteLoading(true);
    const delayMs = firstMountRef.current ? 140 : 160;
    firstMountRef.current = false;
    const timer = window.setTimeout(() => setRouteLoading(false), delayMs);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const isScrollPaused =
    !preloaderDone || cartOpen || wishlistOpen || isAuthModalOpen || Boolean(quickView);
  const { scrollTo } = useLenis(isScrollPaused);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleRevealStart = useCallback(() => setHeroRevealed(true), []);
  const handlePreloaderComplete = useCallback(() => {
    setHeroRevealed(true);
    setPreloaderDone(true);
  }, []);

  const handleOpenQuickView = useCallback((garment: Garment, loupe = false) => {
    setQuickView({ garment, loupe });
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQuickView(null);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col bg-white text-[#111111]">
      <RouteSeo />
      <ScrollToTop />

      <Preloader
        onRevealStart={handleRevealStart}
        onComplete={handlePreloaderComplete}
      />

      <Navbar />

      <main className="flex-1">
        {routeLoading ? (
          <RouteSkeleton pathname={pathname} />
        ) : (
          <Suspense fallback={<RouteSkeleton pathname={pathname} />}>
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    heroRevealed={heroRevealed}
                    onQuickView={(g) => handleOpenQuickView(g, false)}
                  />
                }
              />
              <Route
                path="/gia-treo"
                element={<RackPage onQuickView={(g) => handleOpenQuickView(g, false)} />}
              />
              <Route path="/day-phoi" element={<ClothesLinePage />} />
              <Route
                path="/lookbook"
                element={<LookbookPage onSelectGarment={handleOpenQuickView} />}
              />
              <Route path="/giay" element={<ShoeArcPage />} />
              <Route
                path="/chon-theo-dang"
                element={<BodyFitPage onQuickView={(g) => handleOpenQuickView(g, false)} />}
              />
              <Route
                path="/san-pham"
                element={<RackPage onQuickView={(g) => handleOpenQuickView(g, false)} />}
              />
              <Route
                path="/ao"
                element={<RackPage onQuickView={(g) => handleOpenQuickView(g, false)} />}
              />
              <Route
                path="/quan"
                element={<RackPage onQuickView={(g) => handleOpenQuickView(g, false)} />}
              />
              <Route
                path="/san-pham/:id"
                element={<ProductDetailPage onQuickView={(g) => handleOpenQuickView(g, false)} />}
              />
              <Route path="/ve-skybox" element={<AboutPage />} />
              <Route path="/ve-aurelia" element={<AboutPage />} />
              <Route path="/chinh-sach" element={<PolicyPage />} />
              <Route path="/thanh-toan" element={<CheckoutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        )}
      </main>

      <Footer />

      <QuickViewModal
        garment={quickView?.garment ?? null}
        initialLoupe={quickView?.loupe ?? false}
        onClose={handleCloseQuickView}
      />

      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
      <FlyToCartOverlay />
      <FlyToWishlistOverlay />

      <FloatingContactCta
        hidden={!preloaderDone || cartOpen || wishlistOpen || isAuthModalOpen || Boolean(quickView)}
      />

      {/* Floating Quick Back-to-Top Button anchored bottom-left away from center Outfit Dock & right CTA */}
      <AnimatePresence>
        {showBackTop && !cartOpen && !quickView && (
          <motion.div
            key="back-to-top-wrap"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none fixed bottom-4 left-4 z-[75] sm:bottom-5 sm:left-5"
          >
            <button
              type="button"
              onClick={() => scrollTo(0)}
              aria-label={t('Cuộn lên đầu trang', 'Back to top')}
              title={t('Lên đầu trang', 'Back to top')}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#111111] text-white shadow-[0_10px_28px_rgba(17,17,17,0.28)] ring-2 ring-white/90 transition-all hover:bg-[#9E1B24] active:scale-95 dark:bg-[#F4F4F5] dark:!text-[#111111] dark:shadow-[0_10px_28px_rgba(255,255,255,0.2)] dark:ring-[#0D0D10] dark:hover:bg-[#9E1B24] dark:hover:!text-white sm:h-12 sm:w-12 sm:rounded-2xl"
            >
              <ArrowUp size={18} strokeWidth={2.2} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Black Undo Bar — Appears ONLY when removing an item from Cart */}
      <AnimatePresence>
        {lastRemovedLabel && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 left-4 z-[250] flex flex-wrap items-center gap-3 rounded-full border border-[#111111]/20 bg-[#111111] px-4 py-2.5 text-[#FFFFFF] shadow-xl sm:bottom-20 sm:left-5"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#9E1B24]" />
            <span className="max-w-[230px] truncate text-xs font-medium sm:max-w-xs">
              {t('Đã xóa:', 'Removed:')} {lastRemovedLabel}
            </span>
            <button
              type="button"
              onClick={undoLastRemove}
              className="rounded-full border border-[#FFFFFF]/30 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#E5D3B3] transition-colors hover:border-[#9E1B24] hover:bg-[#9E1B24] hover:text-[#FFFFFF]"
            >
              {t('Hoàn tác', 'Undo')}
            </button>
            <button
              type="button"
              onClick={dismissToast}
              aria-label={t('Đóng thông báo', 'Dismiss')}
              className="text-xs text-[#A1A1AA] hover:text-white"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <CursorProvider>
                <WishlistProvider>
                  <CartProvider>
                    <AtelierShell />
                  </CartProvider>
                </WishlistProvider>
              </CursorProvider>
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
