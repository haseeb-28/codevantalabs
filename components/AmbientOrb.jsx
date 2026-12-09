'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { motionTokens } from '@/lib/motion';

export default function AmbientOrb({ className }) {
  const layer = useRef(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: layer, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-motionTokens.distance, motionTokens.distance]);

  return (
    <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip">
      <motion.div className={`ambient-orb absolute rounded-full ${className}`} style={reduce ? undefined : { y }} />
    </div>
  );
}
