'use client';

import { useMotionValue, useSpring } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import * as m from 'motion/react-m';
import { desktopMotionQuery, motionTokens, tapScale } from '@/lib/motion';

const spring = { stiffness: 290, damping: 24 };

export default function MagneticButton({ href, children, className = '', ...props }) {
  const reduce = usePrefersReducedMotion();
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, spring);
  const y = useSpring(targetY, spring);

  const reset = () => {
    targetX.set(0);
    targetY.set(0);
  };

  const follow = (event) => {
    if (reduce || event.pointerType !== 'mouse' || !window.matchMedia(desktopMotionQuery).matches
      || event.currentTarget.matches(':has(:focus-visible)')) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - left) / width - 0.5;
    const dy = (event.clientY - top) / height - 0.5;
    const factor = motionTokens.magnetDistance / Math.max(0.5, Math.hypot(dx, dy));
    targetX.set(dx * factor);
    targetY.set(dy * factor);
  };

  const interaction = {
    ...props,
    'data-motion-tap': '',
    className: `hero-magnet w-full ${className}`,
    style: reduce ? undefined : { x, y },
    whileTap: reduce ? undefined : tapScale,
    onFocus: reset,
  };

  return (
    <span className="inline-flex max-sm:w-full" onPointerMove={follow} onPointerLeave={reset} onPointerCancel={reset}>
      {href
        ? <m.a {...interaction} href={href}>{children}</m.a>
        : <m.button type="button" {...interaction}>{children}</m.button>}
    </span>
  );
}
