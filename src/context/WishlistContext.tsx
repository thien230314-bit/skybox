import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface WishlistContextValue {
  wishlistIds: string[];
  isOpen: boolean;
  toggleWishlist: (id: string) => void;
  isWished: (id: string) => boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function readUserWishlist(userId: string): string[] {
  try {
    const raw = window.localStorage.getItem(`aurelia_wishlist_${userId}`);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeUserWishlist(userId: string, ids: string[]) {
  try {
    window.localStorage.setItem(`aurelia_wishlist_${userId}`, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user, openAuthModal } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    user ? readUserWishlist(user.id) : []
  );
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      setIsOpen(false);
      return;
    }
    setWishlistIds(readUserWishlist(user.id));
  }, [user]);

  const toggleWishlist = useCallback(
    (id: string) => {
      if (!user) {
        openAuthModal(
          'login',
          'Đăng nhập hoặc đăng ký để lưu thiết kế vào danh sách Yêu thích của bạn.',
          (signedUser) => {
            const existing = readUserWishlist(signedUser.id);
            const next = existing.includes(id) ? existing : [...existing, id];
            writeUserWishlist(signedUser.id, next);
            setWishlistIds(next);
          }
        );
        return;
      }
      setWishlistIds((prev) => {
        const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
        writeUserWishlist(user.id, next);
        return next;
      });
    },
    [user, openAuthModal]
  );

  const isWished = useCallback(
    (id: string) => Boolean(user) && wishlistIds.includes(id),
    [user, wishlistIds]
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
        isOpen,
        toggleWishlist,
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
