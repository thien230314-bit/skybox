import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useCursor } from '../../context/CursorContext';

export function CustomCursor() {
  const { cursor, enabled } = useCursor();
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth lerp follower via spring physics (GPU translate3d)
  const springX = useSpring(mouseX, { stiffness: 360, damping: 32, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 360, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [enabled, mouseX, mouseY, visible]);

  if (!enabled) return null;

  const isBadge = cursor.variant === 'badge';
  const isPointer = cursor.variant === 'pointer';
  const isHidden = cursor.variant === 'hidden' || !visible;

  const size = isBadge ? 72 : isPointer ? 22 : 12;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: springX,
        y: springY,
      }}
      className="pointer-events-none fixed left-0 top-0 z-[120] -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <motion.div
        animate={{
          width: size,
          height: size,
          opacity: isHidden ? 0 : 1,
          scale: isHidden ? 0.5 : 1,
          backgroundColor: isBadge
            ? 'rgba(20, 20, 19, 0.92)'
            : isPointer
              ? 'rgba(122, 46, 46, 0.16)'
              : 'rgba(20, 20, 19, 0.88)',
          borderColor: isBadge
            ? 'rgba(247, 245, 240, 0.25)'
            : isPointer
              ? 'rgba(122, 46, 46, 0.85)'
              : 'rgba(247, 245, 240, 0.45)',
        }}
        transition={{
          type: 'spring',
          stiffness: 340,
          damping: 28,
        }}
        className="flex items-center justify-center rounded-full border backdrop-blur-[2px]"
      >
        {isBadge && cursor.label && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="select-none font-sans text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#F7F5F0]"
          >
            {cursor.label}
          </motion.span>
        )}
      </motion.div>
    </motion.div>
  );
}
