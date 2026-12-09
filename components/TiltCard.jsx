'use client';

import { useRef, useSyncExternalStore } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { desktopMotionQuery, motionTokens } from '@/lib/motion';

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

// Card that tilts toward the cursor with a soft light that follows it.
// Mouse only: touch and reduced-motion users get a flat card.
export default function TiltCard({ children, className = '', as = 'article', ...rest }) {
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { duration: motionTokens.duration, bounce: 0 });
  const sy = useSpring(py, { duration: motionTokens.duration, bounce: 0 });
  const rotateY = useTransform(sx, [0, 1], [-7, 7]);
  const rotateX = useTransform(sy, [0, 1], [6, -6]);
  const lx = useTransform(sx, (v) => `${v * 100}%`);
  const ly = useTransform(sy, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(520px circle at ${lx} ${ly}, rgb(8 145 178 / 0.08), transparent 42%)`;

  const Tag = motion[as] || motion.article;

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

  // Prevent SSR/Hydration mismatch by returning flat card prior to mounting
  if (!mounted) {
    const FallbackTag = as;
    return (
      <FallbackTag className={`group glass-dark glass-hover relative h-full rounded-[26px] ${className}`} {...rest}>
        <div className="relative h-full">{children}</div>
      </FallbackTag>
    );
  }

  return (
    <Tag
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`motion-tilt group glass-dark glass-hover relative h-full rounded-[26px] ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        rotateX: reduce ? 0 : rotateX,
        rotateY: reduce ? 0 : rotateY,
      }}
      {...rest}
    >
      <motion.div
        aria-hidden="true"
        className="motion-spotlight pointer-events-none absolute -inset-px rounded-[26px] opacity-0"
        style={{ background: light }}
      />
      <div className="motion-tilt-content relative h-full" style={{ transform: reduce ? 'none' : 'translateZ(28px)' }}>
        {children}
      </div>
    </Tag>
  );
}
