import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RACK_GARMENTS, formatVND } from '../data/atelierData';
import { Garment } from '../types/atelier';
import { CutoutGarment } from '../components/ui/CutoutGarment';
import { useCart } from '../context/CartContext';
import { useModalScrollLock } from '../hooks/useLenis';

interface ClothesLinePageProps {
  embedded?: boolean;
}

/**
 * In-Store Boutique Suspended Cable Display (/day-phoi):
 * - Features Aurelia's authentic Flagship Boutique interior in shallow depth-of-field
 *   (timber ceiling, warm gallery pendant lighting, showroom racks & full-length mirror)
 * - Centered architectural editorial headline behind a taut steel boutique cable
 * - 9 garments hanging uniformly in 3/4 side profile with crisp white price tags
 * - Sweeping the cursor opens the hovered garment to full front view; resets cleanly on mouse leave
 */
export function ClothesLinePage({ embedded = false }: ClothesLinePageProps) {
  const { addToCart } = useCart();
  const ropeAreaRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedGarment, setSelectedGarment] = useState<Garment | null>(null);
  useModalScrollLock(Boolean(selectedGarment), modalRef);
  const [selectedSize, setSelectedSize] = useState('L');
  const [justAdded, setJustAdded] = useState(false);
  const [showMaterialNote, setShowMaterialNote] = useState(false);

  const items = RACK_GARMENTS.slice(0, 9);
  const count = items.length;

  const handleRopeMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ropeAreaRef.current || selectedGarment) return;
    const rect = ropeAreaRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
    const idx = Math.floor(relX * count);
    if (idx !== hoveredIdx) {
      setHoveredIdx(idx);
    }
  };

  const handleSelect = (g: Garment) => {
    setSelectedGarment(g);
    setSelectedSize(g.sizes.includes('L') ? 'L' : g.sizes[0]);
    setJustAdded(false);
    setShowMaterialNote(false);
  };

  const handleAdd = () => {
    if (!selectedGarment) return;
    addToCart(selectedGarment, selectedSize, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selectedGarment) return;
      if (e.key === 'Escape') setSelectedGarment(null);
      if (e.key === 'ArrowRight') {
        const idx = items.findIndex((g) => g.id === selectedGarment.id);
        if (idx !== -1) handleSelect(items[(idx + 1) % count]);
      }
      if (e.key === 'ArrowLeft') {
        const idx = items.findIndex((g) => g.id === selectedGarment.id);
        if (idx !== -1) handleSelect(items[(idx - 1 + count) % count]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedGarment, items, count]);

  return (
    <section
      className={`relative w-full overflow-hidden bg-[#FFFFFF] text-[#111111] ${
        embedded
          ? 'h-[88svh] min-h-[620px]'
          : 'h-[100svh] min-h-[680px] pt-[76px] lg:pt-[96px]'
      }`}
    >
      {/* Pure Luxury White Architectural Studio Halo (clean light gallery) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_46%,rgba(244,244,245,0.9),#FFFFFF_74%)]"
      />

      {/* Subtle Gallery Floor Shadow Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[#111111]/10"
      />

      {/* Center Editorial Headline Behind the Studio Cable Display */}
      <div
        className={`pointer-events-none absolute inset-x-0 z-10 px-4 text-center ${
          embedded ? 'top-[14%]' : 'top-[14%] lg:top-[16%]'
        }`}
      >
        <p className="text-xs font-medium text-[#6B7280]">
          Không gian trưng bày Skybox · Sài Gòn &amp; Hà Nội
        </p>
        {embedded ? (
          <h2 className="mt-1.5 font-display text-3xl font-bold text-[#111111] sm:text-5xl">
            Lướt chọn trực tiếp trên dây cáp
          </h2>
        ) : (
          <h1 className="mt-1.5 font-display text-3xl font-bold text-[#111111] sm:text-5xl">
            Lướt chọn trực tiếp trên dây cáp
          </h1>
        )}
      </div>

      {/* BOUTIQUE SUSPENDED CABLE + SIDEWAYS HANGING GARMENTS */}
      <div
        ref={ropeAreaRef}
        onMouseMove={handleRopeMouseMove}
        onMouseLeave={() => setHoveredIdx(null)}
        className={`relative z-20 mx-auto h-[460px] w-full max-w-[1440px] cursor-pointer ${
          embedded ? 'mt-28 md:mt-32' : 'mt-16 md:mt-20'
        }`}
      >
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-[320px] w-full overflow-visible"
        >
          <path
            d="M -20 55 Q 720 226 1460 55"
            stroke="rgba(17, 17, 17, 0.78)"
            strokeWidth="1.6"
            fill="none"
          />
        </svg>

        <div className="relative h-full w-full">
          {items.map((garment, idx) => {
            const t = 0.095 + (idx / (count - 1)) * 0.81;
            const ropeY = (1 - t) * (1 - t) * 48 + 2 * (1 - t) * t * 200 + t * t * 48;
            const slopeDeg = (t - 0.5) * -15;

            const isHovered = hoveredIdx === idx;
            const dist = hoveredIdx !== null ? Math.abs(idx - hoveredIdx) : 99;
            const pushX =
              hoveredIdx === null || hoveredIdx === idx
                ? 0
                : Math.sign(idx - hoveredIdx) * (dist === 1 ? 32 : dist === 2 ? 16 : 6);

            const sideTilt = isHovered ? 0 : 1;

            return (
              <motion.div
                key={garment.id}
                style={{
                  left: `${t * 100}%`,
                  top: `${ropeY}px`,
                  transformOrigin: '50% 4%',
                }}
                onClick={() => handleSelect(garment)}
                animate={{
                  x: pushX,
                  scale: isHovered ? 1.36 : 0.96,
                  zIndex: isHovered ? 45 : 25 - dist,
                }}
                transition={{ type: 'spring', stiffness: 250, damping: 23 }}
                className="absolute -translate-x-1/2 cursor-pointer will-change-transform"
              >
                {/* Small White Studio Price Tag Clipped Above the Cable */}
                <div
                  style={{ transform: `rotate(${isHovered ? 0 : slopeDeg}deg)` }}
                  className="mx-auto -mt-8 mb-0.5 w-max rounded-full border border-[#111111]/15 bg-[#FFFFFF] px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.01em] text-[#111111] shadow-sm transition-transform lg:px-3 lg:text-[10px]"
                >
                  {formatVND(garment.price)}
                </div>

                {/* Normalized Real Cutout Garment Hanging from the Boutique Cable */}
                <div className="w-[130px] sm:w-[165px] md:w-[195px] lg:w-[215px]">
                  <CutoutGarment
                    styleConfig={garment.cutout}
                    alt={garment.name}
                    showHanger={true}
                    sideTilt={sideTilt}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Right Minimal Caption */}
      <div className="pointer-events-none absolute bottom-6 right-8 z-20 hidden text-right text-xs text-[#6B6B6A] sm:block">
        <p className="font-medium text-[#111111]/85">
          {hoveredIdx !== null
            ? `${items[hoveredIdx].name} — ${items[hoveredIdx].subtitle}`
            : 'Lướt chuột qua từng móc để xem chính diện từng thiết kế.'}
        </p>
      </div>

      {/* GARMENT QUICK-VIEW MODAL ON CLICK */}
      <AnimatePresence>
        {selectedGarment && (
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={selectedGarment.name}
            key={selectedGarment.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedGarment(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center overscroll-contain bg-[#111111]/45 p-4 text-[#111111] backdrop-blur-sm sm:p-6"
          >
            <div
              data-lenis-prevent
              data-modal-scroll
              onClick={(e) => e.stopPropagation()}
              className="mx-auto grid max-h-[92vh] w-full max-w-4xl grid-cols-1 items-center gap-8 overflow-y-auto overscroll-contain rounded-3xl border border-[#111111]/10 bg-[#FFFFFF] p-6 shadow-2xl sm:p-10 md:grid-cols-12 md:gap-10"
            >
              <motion.div
                initial={{ scale: 0.9, y: 14 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                className="mx-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F4F4F5]/75 p-4 md:col-span-6"
              >
                <button
                  type="button"
                  onClick={() => {
                    const idx = items.findIndex((g) => g.id === selectedGarment.id);
                    handleSelect(items[(idx - 1 + count) % count]);
                  }}
                  aria-label="Áo trước"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-[#FFFFFF] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                >
                  <ChevronLeft size={16} />
                </button>

                <div className="w-[210px] sm:w-[250px] md:w-[280px]">
                  <CutoutGarment
                    styleConfig={selectedGarment.cutout}
                    alt={selectedGarment.name}
                    showHanger={true}
                    sideTilt={0}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const idx = items.findIndex((g) => g.id === selectedGarment.id);
                    handleSelect(items[(idx + 1) % count]);
                  }}
                  aria-label="Áo tiếp theo"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-[#FFFFFF] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                >
                  <ChevronRight size={16} />
                </button>
              </motion.div>

              <div className="mx-auto w-full max-w-sm md:col-span-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-medium tracking-tight text-[#111111] sm:text-3xl">
                      {selectedGarment.name}
                    </h2>
                    <p className="mt-1.5 text-sm font-medium text-[#111111]/80">
                      {formatVND(selectedGarment.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedGarment(null)}
                    aria-label="Đóng"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#111111]/15 bg-[#F4F4F5] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] active:scale-95"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  {selectedGarment.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`flex h-9 min-w-[2.25rem] items-center justify-center rounded-xl border px-2.5 text-xs font-medium transition-all active:scale-95 ${
                        selectedSize === size
                          ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                          : 'border-[#111111]/15 bg-[#F4F4F5]/60 hover:border-[#111111]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-3.5 text-xs font-semibold text-[#FFFFFF] transition-all hover:bg-[#9E1B24] active:scale-[0.97]"
                >
                  {justAdded ? (
                    <>
                      <Check size={14} />
                      <span>Đã thêm vào giỏ hàng</span>
                    </>
                  ) : (
                    <span>Thêm vào giỏ hàng</span>
                  )}
                </button>

                <div className="mt-6 flex items-center justify-between gap-2 text-xs text-[#6B6B6A]">
                  <button
                    type="button"
                    onClick={() => setShowMaterialNote((v) => !v)}
                    className="rounded-full bg-[#F4F4F5] px-3 py-1.5 font-medium transition-all hover:text-[#111111] active:scale-95"
                  >
                    Chi tiết chất liệu {showMaterialNote ? '↑' : '↓'}
                  </button>
                  <Link
                    to={`/san-pham/${selectedGarment.id}`}
                    className="rounded-full px-3 py-1.5 font-medium transition-all hover:bg-[#F4F4F5] hover:text-[#111111] active:scale-95"
                  >
                    Xem trang sản phẩm →
                  </Link>
                </div>

                {showMaterialNote && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 rounded-2xl border border-[#111111]/10 bg-[#F4F4F5]/80 p-3.5 text-xs leading-relaxed text-[#6B6B6A]"
                  >
                    <p className="font-medium text-[#111111]">{selectedGarment.composition}</p>
                    <p className="mt-1">{selectedGarment.fabricNote}</p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
