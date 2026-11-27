import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';

/**
 * Pure GPU-composited (`translate3d` / `scale` / `rotate`) 60fps Fly-to-Cart animation.
 * Anchored at `(0, 0)` with independent X/Y easing curves so horizontal glide and vertical
 * arc combine into a silky-smooth Bezier path straight into `[data-cart-target="true"]`
 * with zero layout thrash.
 */
export function FlyToCartOverlay() {
  const { flyingItems } = useCart();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[130] overflow-hidden"
    >
      <AnimatePresence>
        {flyingItems.map((item) => {
          const initX = item.startX - item.startW / 2;
          const initY = item.startY - item.startH / 2;
          const destX = item.endX - item.startW / 2;
          const destY = item.endY - item.startH / 2;
          const delaySec = item.delayMs / 1000;

          return (
            <motion.div
              key={item.id}
              style={{
                width: item.startW,
                height: item.startH,
                transformOrigin: 'center center',
              }}
              initial={{
                x: initX,
                y: initY,
                scale: 1,
                rotate: 0,
                opacity: 0.96,
              }}
              animate={{
                x: [initX, initX + (destX - initX) * 0.14, destX],
                y: [initY, initY - 36, destY],
                scale: [1, 1.08, 0.18],
                rotate: [0, -4, 12],
                opacity: [0.98, 1, 0.12],
              }}
              transition={{
                duration: 1.25,
                delay: delaySec,
                times: [0, 0.24, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`fixed left-0 top-0 overflow-hidden will-change-transform ${
                item.isCutout
                  ? 'drop-shadow-[0_18px_28px_rgba(17, 17, 17,0.28)]'
                  : 'border border-[#111111]/20 bg-[#F5F5F4] shadow-2xl'
              }`}
            >
              <img
                src={item.src}
                alt=""
                draggable={false}
                className={`h-full w-full ${
                  item.isCutout ? 'object-contain p-1' : 'object-cover object-top'
                }`}
              />
              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-white shadow-md ring-2 ring-white">
                <ShoppingBag size={12} strokeWidth={2} />
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
