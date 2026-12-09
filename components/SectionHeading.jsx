'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { entrance, fadeVariants, motionTokens, revealVariants, revealViewport } from '@/lib/motion';

const lineVariants = {
  hidden: { scaleX: 0 },
  visible: ({ delay }) => ({ scaleX: 1, transition: { ...entrance, delay } }),
};

export default function SectionHeading({ id, title, children, eyebrow, as: Heading = 'h2', stacked = false, compact = false }) {
  const reduce = usePrefersReducedMotion();
  const headingDelay = eyebrow ? motionTokens.stagger : 0;
  return (
    <motion.div
      className={stacked ? 'grid gap-5' : 'mb-9 grid gap-5 lg:mb-12 lg:grid-cols-12 lg:items-end'}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={revealViewport}
    >
      <div className={`min-w-0 ${stacked ? '' : 'lg:col-span-7'} ${compact ? 'text-center' : ''}`}>
        {eyebrow && <motion.p className="section-label mb-4" variants={fadeVariants} data-motion-reveal>{eyebrow}</motion.p>}
        <Heading id={id} className={`section-heading-mask ${compact ? 'section-label' : 'section-title'}`}>
          <motion.span className="block" custom={{ delay: headingDelay }} variants={revealVariants} data-motion-reveal>{title}</motion.span>
        </Heading>
        <motion.span
          aria-hidden="true"
          className={`mt-4 block h-0.5 w-12 origin-left rounded-full bg-linear-to-r from-electric to-royal ${compact ? 'mx-auto' : ''}`}
          custom={{ delay: headingDelay + motionTokens.stagger }}
          variants={lineVariants}
          data-motion-reveal
        />
      </div>
      {children ? <motion.p variants={revealVariants} custom={{ delay: headingDelay }} data-motion-reveal className={`section-description max-w-xl text-[1.05rem] leading-relaxed ${stacked ? '' : 'lg:col-span-5 lg:justify-self-end'}`}>{children}</motion.p> : null}
    </motion.div>
  );
}
