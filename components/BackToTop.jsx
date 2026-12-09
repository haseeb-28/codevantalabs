'use client';

import { useEffect, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import Icon from './Icon';
import { motionTokens } from '@/lib/motion';

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (position) => setVisible(position > motionTokens.backToTopThreshold));

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(window.scrollY > motionTokens.backToTopThreshold));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <button type="button" className="back-to-top btn btn-primary btn-icon fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
      aria-label="Back to top" aria-hidden={!visible} tabIndex={visible ? 0 : -1} data-visible={visible}
      onClick={() => {
        document.querySelector('header nav a')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }}
    >
      <Icon name="arrowRight" className="back-to-top-arrow h-5 w-5 -rotate-90" />
    </button>
  );
}
