import React, { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { CartItem, Garment } from '../types/atelier';
import { GARMENTS } from '../data/atelierData';

export interface FlyingCartItem {
  id: string;
  src: string;
  isCutout: boolean;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  endX: number;
  endY: number;
  delayMs: number;
}

interface AddedBatchEntry {
  garmentId: string;
  size: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  lastRemovedLabel: string | null;
  cartPulse: number;
  flyingItems: FlyingCartItem[];
  openCart: () => void;
  closeCart: () => void;
  addToCart: (
    garment: Garment,
    size: string,
    openDrawer?: boolean,
    originEl?: HTMLElement | null,
    customDelayMs?: number,
    immediate?: boolean
  ) => void;
  undoLastRemove: () => void;
  dismissToast: () => void;
  updateQuantity: (garmentId: string, size: string, delta: number) => void;
  changeItemSize: (garmentId: string, oldSize: string, newSize: string) => void;
  removeItem: (garmentId: string, size: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function findOriginImageRect(
  triggerEl: HTMLElement | null,
  garment: Garment
): { x: number; y: number; w: number; h: number } | null {
  if (typeof window === 'undefined') return null;

  const targetSrcs = [garment.angles[0]?.src, garment.cutout?.cutoutUrl].filter(Boolean);

  if (triggerEl && triggerEl.isConnected) {
    // If caller passed the actual <img> or wrapper containing it directly
    if (triggerEl.tagName === 'IMG') {
      const r = triggerEl.getBoundingClientRect();
      if (r.width > 16 && r.height > 16) {
        const aspect = r.width / Math.max(1, r.height);
        const w = Math.min(200, Math.max(76, r.width));
        const h = w / aspect;
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w, h };
      }
    }

    const scope =
      triggerEl.closest('[data-fly-scope], article, [role="dialog"], form') ??
      triggerEl.closest('section');

    if (scope) {
      const imgs = Array.from(scope.querySelectorAll('img'));
      const matched = imgs.find((img) => {
        const attrSrc = img.getAttribute('src') || '';
        const visible = parseFloat(window.getComputedStyle(img).opacity || '1') > 0.2;
        const rect = img.getBoundingClientRect();
        return (
          visible &&
          rect.width > 16 &&
          rect.height > 16 &&
          targetSrcs.some((s) => s && attrSrc.includes(s.split('?')[0]))
        );
      });

      const chosen =
        matched ??
        imgs.find((img) => {
          const visible = parseFloat(window.getComputedStyle(img).opacity || '1') > 0.2;
          const rect = img.getBoundingClientRect();
          return visible && rect.width > 24 && rect.height > 24;
        });

      if (chosen) {
        const r = chosen.getBoundingClientRect();
        const aspect = r.width / Math.max(1, r.height);
        const w = Math.min(190, Math.max(72, r.width));
        const h = w / aspect;
        return {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          w,
          h,
        };
      }
    }

    const tr = triggerEl.getBoundingClientRect();
    if (tr.width > 0 && tr.height > 0) {
      return {
        x: tr.left + tr.width / 2,
        y: tr.top + tr.height / 2,
        w: 90,
        h: 112,
      };
    }
  }

  return null;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastRemovedLabel, setLastRemovedLabel] = useState<string | null>(null);
  const [lastRemovedBatch, setLastRemovedBatch] = useState<CartItem[]>([]);
  const [flyingItems, setFlyingItems] = useState<FlyingCartItem[]>([]);
  const [cartPulse, setCartPulse] = useState(0);

  const lastPointerRef = useRef<{ el: HTMLElement | null; x: number; y: number }>({
    el: null,
    x: 0,
    y: 0,
  });
  const batchWindowRef = useRef<{ lastTime: number; count: number; entries: AddedBatchEntry[] }>({
    lastTime: 0,
    count: 0,
    entries: [],
  });
  const toastTimerRef = useRef<number | null>(null);
  const pendingCommitTimersRef = useRef<Set<number>>(new Set());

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

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const dismissToast = useCallback(() => {
    setLastRemovedLabel(null);
    setLastRemovedBatch([]);
  }, []);

  const addToCart = useCallback(
    (
      garment: Garment,
      size: string,
      openDrawer = false,
      originEl?: HTMLElement | null,
      customDelayMs?: number,
      immediate = false
    ) => {
      const validGarment = GARMENTS.find((g) => g.id === garment.id) ?? garment;

      const commitGarmentToCart = () => {
        setItems((prev) => {
          const idx = prev.findIndex((i) => i.garment.id === validGarment.id && i.size === size);
          if (idx > -1) {
            const next = [...prev];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
            return next;
          }
          return [...prev, { garment: validGarment, size, quantity: 1 }];
        });
      };

      const now = performance.now();
      if (now - batchWindowRef.current.lastTime < 140) {
        batchWindowRef.current.count += 1;
        batchWindowRef.current.entries.push({ garmentId: validGarment.id, size });
      } else {
        batchWindowRef.current.count = 0;
        batchWindowRef.current.entries = [{ garmentId: validGarment.id, size }];
      }
      batchWindowRef.current.lastTime = now;
      const delayMs =
        typeof customDelayMs === 'number' ? customDelayMs : batchWindowRef.current.count * 520;

      // Launch slow, clearly visible 1.25s GPU Fly-to-Cart flight
      const cartBtn = document.querySelector('[data-cart-target="true"]');
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let flightDurationOffset = 0;

      if (!immediate && cartBtn && !reducedMotion) {
        const cartRect = cartBtn.getBoundingClientRect();
        const trigger =
          originEl ??
          lastPointerRef.current.el ??
          (document.activeElement instanceof HTMLElement ? document.activeElement : null);

        const originRect = findOriginImageRect(trigger, validGarment) ?? {
          x: lastPointerRef.current.x || window.innerWidth / 2,
          y: lastPointerRef.current.y || window.innerHeight / 2,
          w: 112,
          h: 138,
        };

        flightDurationOffset = delayMs + 1250;
        const imgSrc = validGarment.angles[0]?.src || validGarment.cutout.cutoutUrl;
        const flyId = `${validGarment.id}-${size}-${now}-${Math.random().toString(36).slice(2, 7)}`;

        const newFlyItem: FlyingCartItem = {
          id: flyId,
          src: imgSrc,
          isCutout: imgSrc.startsWith('/cutouts/'),
          startX: originRect.x,
          startY: originRect.y,
          startW: originRect.w,
          startH: originRect.h,
          endX: cartRect.left + cartRect.width / 2,
          endY: cartRect.top + cartRect.height / 2,
          delayMs,
        };

        setFlyingItems((prev) => [...prev, newFlyItem]);

        // Only update cart count, add item to cart, and pulse the cart badge once this item arrives
        const landTimer = window.setTimeout(() => {
          pendingCommitTimersRef.current.delete(landTimer);
          commitGarmentToCart();
          setCartPulse((c) => c + 1);
        }, delayMs + 1140);
        pendingCommitTimersRef.current.add(landTimer);

        window.setTimeout(() => {
          setFlyingItems((prev) => prev.filter((item) => item.id !== flyId));
        }, delayMs + 1380);
      } else {
        commitGarmentToCart();
        setCartPulse((c) => c + 1);
      }

      if (openDrawer) {
        if (flightDurationOffset > 0) {
          window.setTimeout(() => setIsOpen(true), flightDurationOffset);
        } else {
          setIsOpen(true);
        }
      }
    },
    []
  );

  const showRemovedToast = useCallback((removed: CartItem[], label: string) => {
    if (removed.length === 0) return;
    setLastRemovedBatch(removed);
    setLastRemovedLabel(label);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setLastRemovedLabel(null);
      setLastRemovedBatch([]);
    }, 5200);
  }, []);

  const undoLastRemove = useCallback(() => {
    if (lastRemovedBatch.length === 0) return;
    setItems((prev) => {
      const next = [...prev];
      for (const removedItem of lastRemovedBatch) {
        const idx = next.findIndex(
          (i) => i.garment.id === removedItem.garment.id && i.size === removedItem.size
        );
        if (idx > -1) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + removedItem.quantity };
        } else {
          next.push(removedItem);
        }
      }
      return next;
    });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setLastRemovedLabel(null);
    setLastRemovedBatch([]);
  }, [lastRemovedBatch]);

  const updateQuantity = useCallback(
    (garmentId: string, size: string, delta: number) => {
      setItems((prev) => {
        const target = prev.find((i) => i.garment.id === garmentId && i.size === size);
        if (target && target.quantity + delta <= 0) {
          showRemovedToast([target], `${target.garment.name} (${target.size})`);
        }
        return prev
          .map((item) =>
            item.garment.id === garmentId && item.size === size
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0);
      });
    },
    [showRemovedToast]
  );

  const changeItemSize = useCallback(
    (garmentId: string, oldSize: string, newSize: string) => {
      if (oldSize === newSize) return;
      setItems((prev) => {
        const source = prev.find((i) => i.garment.id === garmentId && i.size === oldSize);
        if (!source) return prev;
        const existingTarget = prev.find(
          (i) => i.garment.id === garmentId && i.size === newSize
        );
        if (existingTarget) {
          return prev
            .filter((i) => !(i.garment.id === garmentId && i.size === oldSize))
            .map((i) =>
              i.garment.id === garmentId && i.size === newSize
                ? { ...i, quantity: i.quantity + source.quantity }
                : i
            );
        }
        return prev.map((i) =>
          i.garment.id === garmentId && i.size === oldSize ? { ...i, size: newSize } : i
        );
      });
    },
    []
  );

  const removeItem = useCallback(
    (garmentId: string, size: string) => {
      setItems((prev) => {
        const target = prev.find((i) => i.garment.id === garmentId && i.size === size);
        if (target) {
          showRemovedToast([target], `${target.garment.name} (${target.size})`);
        }
        return prev.filter((item) => !(item.garment.id === garmentId && item.size === size));
      });
    },
    [showRemovedToast]
  );

  const clearCart = useCallback(() => {
    pendingCommitTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    pendingCommitTimersRef.current.clear();
    setFlyingItems([]);
    setItems((prev) => {
      if (prev.length > 0) {
        const totalItems = prev.reduce((s, x) => s + x.quantity, 0);
        showRemovedToast(prev, `${totalItems} sản phẩm`);
      }
      return [];
    });
  }, [showRemovedToast]);

  const totalCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.garment.price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalCount,
        subtotal,
        lastRemovedLabel,
        cartPulse,
        flyingItems,
        openCart,
        closeCart,
        addToCart,
        undoLastRemove,
        dismissToast,
        updateQuantity,
        changeItemSize,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
