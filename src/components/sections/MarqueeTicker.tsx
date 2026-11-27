import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'framer-motion';
import { MARQUEE_ITEMS } from '../../data/atelierData';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

function wrapPercent(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export function MarqueeTicker() {
  const reducedMotion = usePrefersReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 350 });
  const velocityFactor = useTransform(smoothVelocity, [-2500, 0, 2500], [-3, 0, 3], { clamp: true });
  const directionRef = useRef<number>(-1);

  useAnimationFrame((_, delta) => {
    if (reducedMotion) return;
    const vf = velocityFactor.get();
    if (vf < -0.15) directionRef.current = 1;
    else if (vf > 0.15) directionRef.current = -1;

    const moveBy = directionRef.current * 2.8 * (delta / 1000);
    const boost = directionRef.current * Math.abs(vf) * 3.5 * (delta / 1000);
    baseX.set(wrapPercent(-50, 0, baseX.get() + moveBy + boost));
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  const stripContent = (
    <div className="flex shrink-0 items-center">
      {MARQUEE_ITEMS.map((item, idx) => (
        <span key={idx} className="inline-flex items-center">
          <span className="px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#111111] md:px-9 md:text-[13px]">
            {item}
          </span>
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#9E1B24]" />
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-label="Thông tin nổi bật"
      className="relative overflow-hidden border-y border-[#111111]/12 bg-[#F6F6F5] py-3.5"
    >
      <motion.div
        style={{ x: reducedMotion ? '0%' : x }}
        className="flex w-max whitespace-nowrap will-change-transform"
      >
        {stripContent}
        {stripContent}
        {stripContent}
        {stripContent}
      </motion.div>
    </div>
  );
}
