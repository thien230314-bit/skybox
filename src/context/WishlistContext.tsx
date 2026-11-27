import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { GARMENTS, SNEAKERS } from '../data/atelierData';
import { getBaseGarmentId } from '../utils/variantHelper';

export interface FlyingWishlistItem {
  id: string;
  src: string;
  isCutout: boolean;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  endX: number;
  endY: number;
}

export interface WishlistEntry {
  id: string;
  size: string;
}

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistItems: WishlistEntry[];
  isOpen: boolean;
  wishlistPulse: number;
  flyingWishlistItems: FlyingWishlistItem[];
  toggleWishlist: (id: string, originEl?: HTMLElement | null, preferredSize?: string) => void;
  updateWishlistSize: (id: string, size: string) => void;
  getWishedSize: (id: string) => string | undefined;
  isWished: (id: string) => boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function resolveDefaultSize(id: string): string {
  const baseId = getBaseGarmentId(id);
  const garment = GARMENTS.find((g) => g.id === baseId || g.id === id);
  if (garment) {
    return garment.sizes.includes('L') ? 'L' : garment.sizes[0] || 'M';
  }
  const sneaker = SNEAKERS.find((s) => s.id === id);
  if (sneaker) {
    return sneaker.sizes.includes('41') ? '41' : sneaker.sizes[0] || '41';
  }
  return 'M';
}

function readUserWishlist(userId: string): WishlistEntry[] {
  try {
    const raw = window.localStorage.getItem(`aurelia_wishlist_${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<string | WishlistEntry>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        if (typeof entry === 'string') {
          return { id: entry, size: resolveDefaultSize(entry) };
        }
        if (entry && typeof entry.id === 'string') {
          return { id: entry.id, size: entry.size || resolveDefaultSize(entry.id) };
        }
        return null;
      })
      .filter((entry): entry is WishlistEntry => entry !== null);
  } catch {
    return [];
  }
}

function writeUserWishlist(userId: string, entries: WishlistEntry[]) {
  try {
    window.localStorage.setItem(`aurelia_wishlist_${userId}`, JSON.stringify(entries));
  } catch {
    // Ignore storage errors
  }
}

function resolveItemImage(id: string): { src: string; isCutout: boolean } {
  const baseId = getBaseGarmentId(id);
  const garment = GARMENTS.find((g) => g.id === baseId || g.id === id);
  if (garment) {
    const src = garment.angles[0]?.src || garment.cutout.cutoutUrl;
    return { src, isCutout: src.startsWith('/cutouts/') };
  }
  const sneaker = SNEAKERS.find((s) => s.id === id);
  if (sneaker) {
    return { src: sneaker.cutoutUrl, isCutout: true };
  }
  return { src: '/cutouts/garment-01.png', isCutout: true };
}

function findWishlistOriginRect(
  triggerEl: HTMLElement | null,
  expectedSrc: string
): { x: number; y: number; w: number; h: number } | null {
  if (typeof window === 'undefined' || !triggerEl || !triggerEl.isConnected) return null;

  if (triggerEl.tagName === 'IMG') {
    const r = triggerEl.getBoundingClientRect();
    if (r.width > 12 && r.height > 12) {
      const aspect = r.width / Math.max(1, r.height);
      const w = Math.min(140, Math.max(64, r.width));
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w, h: w / aspect };
    }
  }

  const scope =
    triggerEl.closest('[data-fly-scope], article, [role="dialog"]') ?? triggerEl.closest('section');

  if (scope) {
    const imgs = Array.from(scope.querySelectorAll('img'));
    const matched =
      imgs.find((img) => {
        const attrSrc = img.getAttribute('src') || '';
        const r = img.getBoundingClientRect();
        return r.width > 16 && r.height > 16 && expectedSrc && attrSrc.includes(expectedSrc.split('?')[0]);
      }) ??
      imgs.find((img) => {
        const r = img.getBoundingClientRect();
        return r.width > 24 && r.height > 24;
      });

    if (matched) {
      const r = matched.getBoundingClientRect();
      const aspect = r.width / Math.max(1, r.height);
      const w = Math.min(130, Math.max(60, r.width));
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w, h: w / aspect };
    }
  }

  const tr = triggerEl.getBoundingClientRect();
  if (tr.width > 0 && tr.height > 0) {
    return { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2, w: 68, h: 84 };
  }
  return null;
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, openAuthModal } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<WishlistEntry[]>(() =>
    user ? readUserWishlist(user.id) : []
  );
  const wishlistIds = React.useMemo(() => wishlistItems.map((item) => item.id), [wishlistItems]);
  const [isOpen, setIsOpen] = useState(false);
  const [wishlistPulse, setWishlistPulse] = useState(0);
  const [flyingWishlistItems, setFlyingWishlistItems] = useState<FlyingWishlistItem[]>([]);
  const lastPointerRef = useRef<{ el: HTMLElement | null; x: number; y: number }>({
    el: null,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const capturePointer = (e: PointerEvent) => {
      const target = e.target instanceof HTMLElement ? e.target : null;
      lastPointerRef.current = {
        el: target?.closest('button, a, [role="button"]') ?? target,
        x: e.clientX,
        y: e.clientY,
      };
    };
    window.addEventListener('pointerdown', capturePointer, true);
    return () => window.removeEventListener('pointerdown', capturePointer, true);
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistItems([]);
      setIsOpen(false);
      return;
    }
    setWishlistItems(readUserWishlist(user.id));
  }, [user]);

  const launchWishlistFlight = useCallback(
    (id: string, originEl: HTMLElement | null | undefined, onLand: () => void) => {
      const targetBtn = document.querySelector('[data-wishlist-target="true"]');
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!targetBtn || reducedMotion) {
        onLand();
        setWishlistPulse((p) => p + 1);
        return;
      }

      const targetRect = targetBtn.getBoundingClientRect();
      const { src, isCutout } = resolveItemImage(id);
      const trigger =
        originEl ??
        lastPointerRef.current.el ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null);

      const originRect = findWishlistOriginRect(trigger, src) ?? {
        x: lastPointerRef.current.x || window.innerWidth / 2,
        y: lastPointerRef.current.y || window.innerHeight / 2,
        w: 72,
        h: 92,
      };

      const flyId = `wish-${id}-${performance.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setFlyingWishlistItems((prev) => [
        ...prev,
        {
          id: flyId,
          src,
          isCutout,
          startX: originRect.x,
          startY: originRect.y,
          startW: originRect.w,
          startH: originRect.h,
          endX: targetRect.left + targetRect.width / 2,
          endY: targetRect.top + targetRect.height / 2,
        },
      ]);

      window.setTimeout(() => {
        onLand();
        setWishlistPulse((p) => p + 1);
      }, 880);

      window.setTimeout(() => {
        setFlyingWishlistItems((prev) => prev.filter((item) => item.id !== flyId));
      }, 1080);
    },
    []
  );

  const toggleWishlist = useCallback(
    (id: string, originEl?: HTMLElement | null, preferredSize?: string) => {
      const chosenSize = preferredSize || resolveDefaultSize(id);

      if (!user) {
        openAuthModal(
          'login',
          'Đăng nhập hoặc đăng ký để lưu thiết kế vào danh sách Yêu thích của bạn.',
          (signedUser) => {
            launchWishlistFlight(id, originEl, () => {
              const existing = readUserWishlist(signedUser.id);
              const next = existing.some((item) => item.id === id)
                ? existing.map((item) => (item.id === id ? { ...item, size: chosenSize } : item))
                : [...existing, { id, size: chosenSize }];
              writeUserWishlist(signedUser.id, next);
              setWishlistItems(next);
            });
          }
        );
        return;
      }

      if (wishlistItems.some((item) => item.id === id)) {
        setWishlistItems((prev) => {
          const next = prev.filter((item) => item.id !== id);
          writeUserWishlist(user.id, next);
          return next;
        });
        return;
      }

      launchWishlistFlight(id, originEl, () => {
        setWishlistItems((prev) => {
          if (prev.some((item) => item.id === id)) return prev;
          const next = [...prev, { id, size: chosenSize }];
          writeUserWishlist(user.id, next);
          return next;
        });
      });
    },
    [user, wishlistItems, openAuthModal, launchWishlistFlight]
  );

  const updateWishlistSize = useCallback(
    (id: string, size: string) => {
      if (!user) return;
      setWishlistItems((prev) => {
        const next = prev.map((item) => (item.id === id ? { ...item, size } : item));
        writeUserWishlist(user.id, next);
        return next;
      });
    },
    [user]
  );

  const getWishedSize = useCallback(
    (id: string) => wishlistItems.find((item) => item.id === id)?.size,
    [wishlistItems]
  );

  const isWished = useCallback(
    (id: string) => Boolean(user) && wishlistItems.some((item) => item.id === id),
    [user, wishlistItems]
  );

  const openWishlist = useCallback(() => {
    if (!user) {
      openAuthModal(
        'login',
        'Vui lòng đăng nhập hoặc đăng ký để xem các sản phẩm đã lưu yêu thích.',
        () => setIsOpen(true)
      );
      return;
    }
    setIsOpen(true);
  }, [user, openAuthModal]);

  const closeWishlist = useCallback(() => setIsOpen(false), []);

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistItems,
        isOpen,
        wishlistPulse,
        flyingWishlistItems,
        toggleWishlist,
        updateWishlistSize,
        getWishedSize,
        isWished,
        openWishlist,
        closeWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
