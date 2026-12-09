'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { desktopMotionQuery, motionTokens } from '@/lib/motion';

export default function TiltCard({ children }) {
  const reduce = usePrefersReducedMotion();
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { duration: motionTokens.duration, bounce: 0 });
  const sy = useSpring(py, { duration: motionTokens.duration, bounce: 0 });
  const rotateY = useTransform(sx, [0, 1], [-3, 3]);
  const rotateX = useTransform(sy, [0, 1], [3, -3]);
  const x = useTransform(sx, (v) => `${50 + (v - 0.5) * 100}%`);
  const y = useTransform(sy, (v) => `${50 + (v - 0.5) * 100}%`);

  function onPointerMove(e) {
    if (reduce || !ref.current || e.pointerType !== 'mouse' ||
      !window.matchMedia(desktopMotionQuery).matches) return;
    const rect = ref.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  function onPointerLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div ref={ref} className="tilt-stage relative [perspective:900px]" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <motion.div className="motion-tilt relative" style={reduce ? undefined : { rotateX, rotateY }}>
        {children}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip rounded-[26px]">
          <motion.div
            className="motion-spotlight absolute -top-1/2 -left-1/2 h-full w-full bg-[radial-gradient(closest-side,rgb(103_232_249/0.15),transparent)] opacity-0"
            style={{ x, y }}
          />
        </div>
      </motion.div>
    </div>
  );
}
