import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';

/**
 * Pure GPU-composited Fly-to-Wishlist animation:
 * Product preview + pulsing crimson heart badge arc smoothly into the Navbar Heart icon,
 * updating the wishlist count and pulsing the heart icon upon arrival.
 */
export function FlyToWishlistOverlay() {
  const { flyingWishlistItems } = useWishlist();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[135] overflow-hidden"
    >
      <AnimatePresence>
        {flyingWishlistItems.map((item) => {
          const initX = item.startX - item.startW / 2;
          const initY = item.startY - item.startH / 2;
          const destX = item.endX - item.startW / 2;
          const destY = item.endY - item.startH / 2;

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
                opacity: 0.98,
              }}
              animate={{
                x: [initX, initX + (destX - initX) * 0.22, destX],
                y: [initY, initY - 42, destY],
                scale: [1, 1.12, 0.22],
                rotate: [0, 8, -10],
                opacity: [1, 1, 0.16],
              }}
              transition={{
                duration: 0.96,
                times: [0, 0.28, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed left-0 top-0 overflow-visible will-change-transform"
            >
              <div
                className={`h-full w-full overflow-hidden rounded-2xl ${
                  item.isCutout
                    ? 'bg-white/90 drop-shadow-[0_14px_24px_rgba(158,27,36,0.28)]'
                    : 'border border-[#9E1B24]/25 bg-[#F5F5F4] shadow-xl'
                }`}
              >
                <img
                  src={item.src}
                  alt=""
                  draggable={false}
                  className={`h-full w-full ${
                    item.isCutout ? 'object-contain p-1.5' : 'object-cover object-top'
                  }`}
                />
              </div>

              <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#9E1B24] text-white shadow-lg ring-2 ring-white">
                <Heart size={13} className="fill-white text-white" />
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
