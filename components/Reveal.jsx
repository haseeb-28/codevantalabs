'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { revealVariants, revealViewport } from '@/lib/motion';

export default function Reveal({ children, delay = 0, direction = 'up', aboveFold = false, className }) {
  const reduce = usePrefersReducedMotion();

  return (
    <motion.div
      className={className}
      data-motion-reveal
      custom={{ delay, direction }}
      variants={revealVariants}
      initial={reduce ? false : aboveFold ? 'present' : 'hidden'}
      whileInView="visible"
      viewport={revealViewport}
    >
      {children}
    </motion.div>
  );
}
