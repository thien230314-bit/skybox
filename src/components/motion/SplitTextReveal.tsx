import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

interface SplitTextRevealProps {
  id?: string;
  lines: React.ReactNode[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  /** If defined, animates immediately when true instead of waiting for viewport */
  trigger?: boolean;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function SplitTextReveal({
  id,
  lines,
  as = 'h2',
  className = '',
  lineClassName = '',
  delay = 0,
  stagger = 0.09,
  trigger,
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  // Observe the static outer container (not the y-shifted span) so reveal never stalls
  const inView = useInView(containerRef, { once: true, amount: 0.05 });
  const shouldReveal = trigger !== undefined ? trigger : inView;
  const Tag = as;

  return (
    <div ref={containerRef}>
      <Tag id={id} className={className}>
        {lines.map((line, index) => (
          <span key={index} className={`block overflow-hidden pb-[0.06em] ${lineClassName}`}>
            {reducedMotion ? (
              <span className="block">{line}</span>
            ) : (
              <motion.span
                className="block will-change-transform"
                initial={{ y: '105%', opacity: 0.01 }}
                animate={shouldReveal ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0.01 }}
                transition={{
                  duration: 0.9,
                  delay: delay + index * stagger,
                  ease: EDITORIAL_EASE,
                }}
              >
                {line}
              </motion.span>
            )}
          </span>
        ))}
      </Tag>
    </div>
  );
}
