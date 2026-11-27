import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useCursor } from '../../context/CursorContext';
import { useIsDesktopPointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'light' | 'dark' | 'outline' | 'solidLight';
  className?: string;
  ariaLabel?: string;
  strength?: number;
}

export function MagneticButton({
  children,
  onClick,
  type = 'button',
  variant = 'light',
  className = '',
  ariaLabel,
  strength = 0.24,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { setCursor, resetCursor } = useCursor();
  const isDesktop = useIsDesktopPointer();
  const reducedMotion = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 240, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 240, damping: 18, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDesktop || reducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    rawX.set(Math.max(-14, Math.min(14, dx)));
    rawY.set(Math.max(-10, Math.min(10, dy)));
  };

  const handleMouseEnter = () => {
    setHovered(true);
    setCursor('pointer');
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
    resetCursor();
  };

  const stylesByVariant = {
    light: {
      base: 'border border-[#FFFFFF]/55 text-[#FFFFFF] bg-[#111111]/25 backdrop-blur-sm',
      fill: 'bg-[#FFFFFF]',
      hoverText: 'text-[#111111]',
    },
    solidLight: {
      base: 'border border-[#FFFFFF] bg-[#FFFFFF] text-[#111111]',
      fill: 'bg-[#9E1B24]',
      hoverText: 'text-[#FFFFFF]',
    },
    dark: {
      base: 'border border-[#111111] bg-[#111111] text-[#FFFFFF]',
      fill: 'bg-[#9E1B24]',
      hoverText: 'text-[#FFFFFF]',
    },
    outline: {
      base: 'border border-[#111111]/30 text-[#111111] bg-transparent',
      fill: 'bg-[#111111]',
      hoverText: 'text-[#FFFFFF]',
    },
  }[variant];

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full px-7 py-3.5 label-micro transition-colors duration-300 ${stylesByVariant.base} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${stylesByVariant.fill} ${
          hovered ? 'translate-y-0' : 'translate-y-full'
        }`}
      />
      <span
        className={`relative z-10 inline-flex items-center gap-2.5 transition-colors duration-300 ${
          hovered ? stylesByVariant.hoverText : ''
        }`}
      >
        {children}
      </span>
    </motion.button>
  );
}
