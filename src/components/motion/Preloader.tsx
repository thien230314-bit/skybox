import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

interface PreloaderProps {
  onRevealStart: () => void;
  onComplete: () => void;
}

export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('skybox_intro_seen') === '1';
  });

  useEffect(() => {
    if (done || reducedMotion) {
      onRevealStart();
      onComplete();
      setDone(true);
      return;
    }

    let rafId = 0;
    const duration = 420;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        sessionStorage.setItem('skybox_intro_seen', '1');
        setTimeout(() => {
          setExiting(true);
          onRevealStart();
        }, 60);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [done, reducedMotion, onRevealStart, onComplete]);

  if (done) return null;

  const formatted = String(progress).padStart(2, '0');

  return (
    <AnimatePresence>
      <motion.div
        key="preloader"
        aria-label="Đang tải Skybox"
        role="status"
        initial={{ y: '0%' }}
        animate={exiting ? { y: '-100%' } : { y: '0%' }}
        transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (exiting) {
            setDone(true);
            onComplete();
          }
        }}
        className="fixed inset-0 z-[100] flex flex-col justify-between bg-white px-6 py-8 text-[#111111] md:px-12 md:py-10 will-change-transform"
      >
        <div className="flex items-center justify-between label-micro text-[#6B6B6A]">
          <span>SÀI GÒN · HÀ NỘI</span>
          <span>DROP THU ĐÔNG ’26</span>
        </div>

        <div className="flex flex-col items-center justify-center text-center">
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl font-semibold tracking-[0.22em] text-[#111111] sm:text-5xl"
            >
              SKYBOX
            </motion.p>
          </div>
          <span className="mt-2.5 text-sm font-medium text-[#6B6B6A]">
            Thời trang đương đại Việt Nam
          </span>
        </div>

        <div className="space-y-3">
          <div className="h-[1px] w-full overflow-hidden bg-[#111111]/12">
            <div
              className="h-full origin-left bg-[#111111] transition-transform duration-75 will-change-transform"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <div className="flex items-end justify-between">
            <span className="label-micro text-[#6B6B6A]">ĐANG MỞ KHÔNG GIAN TRƯNG BÀY</span>
            <span className="font-display text-3xl font-semibold leading-none tabular-nums text-[#111111] md:text-4xl">
              {formatted}%
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
