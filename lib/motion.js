export const motionTokens = {
  ease: [0.22, 1, 0.36, 1],
  duration: 0.6,
  stagger: 0.08,
  distance: 24,
  pageFade: 0.25,
  headerDistance: 12,
  magnetDistance: 6,
  heroScrollDistance: 40,
  heroScrollScale: 1.06,
  heroReelDuration: 12.5,
  lift: 6,
  cardScale: 0.96,
  projectParallax: 20,
  errorDuration: 0.28,
  backToTopThreshold: 600,
};

export const motionCss = {
  '--motion-ease': `cubic-bezier(${motionTokens.ease.join(', ')})`,
  '--motion-duration': `${motionTokens.duration}s`,
  '--motion-stagger': `${motionTokens.stagger}s`,
  '--motion-distance': `${motionTokens.distance}px`,
  '--motion-header-distance': `${motionTokens.headerDistance}px`,
  '--hero-reel-time': `${motionTokens.heroReelDuration}s`,
  '--motion-lift': `${motionTokens.lift}px`,
  '--motion-card-scale': motionTokens.cardScale,
  '--motion-error-duration': `${motionTokens.errorDuration}s`,
};

const offsets = {
  up: { y: motionTokens.distance },
  down: { y: -motionTokens.distance },
  left: { x: motionTokens.distance },
  right: { x: -motionTokens.distance },
};

export const entrance = { duration: motionTokens.duration, ease: motionTokens.ease };
export const desktopMotionQuery = '(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export const revealVariants = {
  hidden: ({ direction = 'up' } = {}) => ({ opacity: 0, ...offsets[direction] }),
  present: { opacity: 0.86, y: motionTokens.distance / 3 },
  visible: ({ delay = 0 } = {}) => ({ opacity: 1, x: 0, y: 0, transition: { ...entrance, delay } }),
};

export const staggerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: motionTokens.stagger } },
};

export const fadeVariants = {
  hidden: { opacity: 0 },
  visible: ({ delay = 0 } = {}) => ({ opacity: 1, transition: { ...entrance, delay } }),
};

export const scaleRevealVariants = {
  hidden: { opacity: 0, scale: motionTokens.cardScale },
  visible: ({ delay = 0 } = {}) => ({ opacity: 1, scale: 1, transition: { ...entrance, delay } }),
};
