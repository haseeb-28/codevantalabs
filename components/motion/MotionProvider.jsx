'use client';

import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';

export default function MotionProvider({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>{children}</LazyMotion>
    </MotionConfig>
  );
}
