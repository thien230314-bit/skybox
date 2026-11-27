import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { RUNWAY_LOOKS, GARMENTS, formatVND } from '../../data/atelierData';
import { Garment } from '../../types/atelier';
import { SplitTextReveal } from '../motion/SplitTextReveal';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

interface HorizontalRunwayProps {
  onQuickView: (garment: Garment, enableLoupe?: boolean) => void;
}

/**
 * Scroll-Pinned Horizontal Editorial Lookbook (#111111 Obsidian Gallery Stage).
 * Sharp 0px frames with restrained architectural captions matching luxury houses.
 */
export function HorizontalRunway({ onQuickView }: HorizontalRunwayProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const xTrack = useTransform(scrollYProgress, [0, 1], ['2%', '-70%']);
  const progressBarScale = useTransform(scrollYProgress, [0, 1], [0.16, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const idx = Math.min(
      RUNWAY_LOOKS.length - 1,
      Math.max(0, Math.round(v * (RUNWAY_LOOKS.length - 1)))
    );
    if (idx !== activeIndex) setActiveIndex(idx);
  });

  const activeLook = RUNWAY_LOOKS[activeIndex] ?? RUNWAY_LOOKS[0];

  const renderLookCard = (look: (typeof RUNWAY_LOOKS)[number]) => {
    const hotspotGarment = GARMENTS.find((g) => g.id === look.hotspots[0]?.garmentId);
    return (
      <article
        key={look.id}
        className="group relative flex w-[76vw] shrink-0 snap-center flex-col sm:w-[52vw] md:w-[38vw] lg:w-[32vw]"
      >
        <div
          onClick={() => hotspotGarment && onQuickView(hotspotGarment, false)}
          className="relative aspect-[3/4] max-h-[60vh] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#181817]"
        >
          <img
            src={look.image}
            alt={look.title}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 will-change-transform group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/65 via-transparent to-[#111111]/20"
          />
          <span className="absolute left-4 top-4 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]/85">
            LOOK {look.number}
          </span>
        </div>

        {/* Clean Below-Photo Editorial Readout */}
        <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-[#FFFFFF]/15 pb-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium text-[#FFFFFF]">{look.title}</h3>
            {hotspotGarment && (
              <p className="mt-0.5 text-xs text-[#FFFFFF]/60 tabular-nums">
                {hotspotGarment.name} · {formatVND(hotspotGarment.price)}
              </p>
            )}
          </div>

          {hotspotGarment && (
            <button
              type="button"
              onClick={() => onQuickView(hotspotGarment, false)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FFFFFF]/25 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition-all hover:bg-[#FFFFFF] hover:text-[#111111] active:scale-95"
            >
              <span>Xem</span>
              <ArrowUpRight size={13} />
            </button>
          )}
        </div>
      </article>
    );
  };

  if (reducedMotion) {
    return (
      <section className="bg-[#111111] py-16 text-[#FFFFFF]">
        <div className="mx-auto max-w-[1680px] px-5 md:px-10">
          <h2 className="mb-8 font-editorial text-4xl font-normal">Lookbook Thu Đông ’26</h2>
          <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar">
            {RUNWAY_LOOKS.map(renderLookCard)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative bg-[#111111] text-[#FFFFFF]">
      <div ref={trackRef} className="relative md:h-[250vh]">
        <div className="flex flex-col justify-between py-14 md:sticky md:top-[60px] md:h-[calc(100svh-60px)] md:overflow-hidden md:py-9">
          <div className="mx-auto flex w-full max-w-[1680px] items-end justify-between gap-4 px-5 md:px-10">
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]/55">
                SÀN DIỄN SỐ · LOOK {activeLook.number} / 0{RUNWAY_LOOKS.length}
              </p>
              <SplitTextReveal
                as="h2"
                className="mt-1 font-editorial text-3xl font-normal text-[#FFFFFF] sm:text-4xl"
                lines={[<span key="r1">Tất Cả Bản Phối Thu Đông ’26</span>]}
              />
            </div>

            <span className="hidden text-[11px] uppercase tracking-[0.16em] text-[#FFFFFF]/55 md:inline">
              {activeLook.mood}
            </span>
          </div>

          <div className="my-auto mt-6 overflow-x-auto px-5 pb-4 snap-x snap-mandatory no-scrollbar md:mt-0 md:overflow-visible md:px-10 md:pb-0">
            <motion.div
              style={{ x: xTrack }}
              className="flex gap-5 will-change-transform md:gap-6"
            >
              {RUNWAY_LOOKS.map(renderLookCard)}
            </motion.div>
          </div>

          <div className="mx-auto hidden w-full max-w-[1680px] items-center gap-4 px-5 md:flex md:px-10">
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/55">01</span>
            <div className="relative h-[1px] flex-1 overflow-hidden bg-[#FFFFFF]/15">
              <motion.div
                style={{ scaleX: progressBarScale }}
                className="h-full origin-left bg-[#FFFFFF] will-change-transform"
              />
            </div>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#FFFFFF]/55">
              0{RUNWAY_LOOKS.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
