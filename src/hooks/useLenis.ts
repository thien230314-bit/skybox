import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { usePrefersReducedMotion } from './useMediaQuery';

let modalLockCount = 0;
const lockListeners = new Set<() => void>();

function notifyLockListeners() {
  lockListeners.forEach((fn) => fn());
}

/**
 * Locks background page & Lenis smooth scroll while a modal or drawer is open,
 * while permitting wheel scrolling exclusively inside `[data-modal-scroll]` (and blocking scroll-chaining at bounds).
 */
export function useModalScrollLock(
  isOpen: boolean,
  containerRef?: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!isOpen) return;

    modalLockCount += 1;
    notifyLockListeners();

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const onWheel = (e: WheelEvent) => {
      const target = e.target instanceof Node ? e.target : null;
      const root = containerRef?.current;
      const scroller =
        target instanceof HTMLElement
          ? target.closest<HTMLElement>('[data-modal-scroll]')
          : target?.parentElement?.closest<HTMLElement>('[data-modal-scroll]') ?? null;

      if (!scroller || (root && !root.contains(scroller))) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      const { scrollTop, scrollHeight, clientHeight } = scroller;
      const canScroll = scrollHeight > clientHeight + 1;
      const atTop = scrollTop <= 0 && e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1 && e.deltaY > 0;
      if (!canScroll || atTop || atBottom) {
        if (e.cancelable) e.preventDefault();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false, capture: true });

    return () => {
      window.removeEventListener('wheel', onWheel, true);
      modalLockCount = Math.max(0, modalLockCount - 1);
      if (modalLockCount === 0) {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      }
      notifyLockListeners();
    };
  }, [isOpen, containerRef]);
}

export function useLenis(paused: boolean) {
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { pathname } = useLocation();
  const [hasExternalLock, setHasExternalLock] = useState(() => modalLockCount > 0);

  useEffect(() => {
    const sync = () => setHasExternalLock(modalLockCount > 0);
    lockListeners.add(sync);
    return () => {
      lockListeners.delete(sync);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 0.92,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.5,
      prevent: (node) => Boolean(node.closest('[data-lenis-prevent]')),
    });

    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Reset Lenis virtual scroll immediately on route change so pages always open at top
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused || hasExternalLock) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [paused, hasExternalLock]);

  const scrollTo = (target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.0 });
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  return { scrollTo };
}
