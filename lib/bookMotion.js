// Edit the poses here. The lift pause repeats the lift pose before the main turn.
export const FEATURED_LIMIT = 5;

export const bookPoses = {
  rest: { at: 0, rotateY: 0, translateZ: 0, skewY: 0, scaleX: 1 },
  lift: { at: 0.12, rotateY: -5, translateZ: 8, skewY: 0, scaleX: 1 },
  mid: { at: 0.55, rotateY: -100, translateZ: 0, skewY: 3, scaleX: 0.97 },
  overshoot: { at: 0.9, rotateY: -184, translateZ: 0, skewY: -0.6, scaleX: 0.995 },
  settle: { at: 1, rotateY: -180, translateZ: 0, skewY: 0, scaleX: 1 },
};

export const bookMotion = {
  turnFraction: 0.55,
  scrollSvhPerTurn: 60,
  library: { duration: 0.6, ease: [0.22, 1, 0.36, 1], riffleLimit: 8, riffleAngle: -25, riffleStagger: 0.025, riffleJumpSpreads: 4, fade: 0.18 },
  perspectivePx: 2200,
  bezier: [0.65, 0, 0.35, 1],
  liftHoldUntil: 0.19,
  arc: { depth: 40, rise: -4 },
  cover: {
    slideAt: [0, 0.19, 0.75, 1],
    slideX: ['-25%', '-25%', '0%', '0%'],
    boardAt: [0.19, 0.55],
    liningAt: [0.9, 1],
  },
  layers: { faceOffsetPx: 0.4, leafSpacingPx: 0.2 },
  reveal: { start: 0.92, rise: 8, folioPeak: 0.97, folioScale: 1.12 },
  lighting: {
    angles: [-180, -90, 0],
    surroundings: 0.25,
    shadow: 0.32,
    highlight: 0.28,
    sweepPercent: 65,
    castAt: [0, 0.5, 1],
    castX: [0, -7, 0],
    castY: [0, 4, 0],
  },
  stack: { emptyScale: 0.14, fullScale: 1 },
  ribbon: { at: [0, 0.34, 0.65, 0.84, 0.95, 1], angle: [0, 5, -8, 4, -1.5, 0] },
  firstLift: { at: [0, 0.48, 1], y: [0, -6, 0] },
  finalBump: { at: [0, 0.88, 0.97, 1], scale: [1, 1, 1.01, 1] },
  hover: { degrees: -6, duration: 0.18 },
  mouse: { y: [0, -4, 0], duration: 1, pause: 0.28, stopAfter: 0.04 },
  snap: { duration: 0.5, debounceMs: 120, restInsetPx: 2, pixelTolerance: 1 },
  jump: { base: 0.5, perSpread: 0.12, max: 1.6, travelExaggeration: 0.25 },
  drag: { cornerPx: 96, flickSpeed: 0.5 },
  quality: { turns: 3, maxFrameMs: 20, idleMs: 120 },
  curl: { start: 0.02, end: 0.98, strips: 10, bend: 28, frames: 30, maxFrameMs: 20 },
  tilt: { x: 3, y: 4, stiffness: 120, damping: 20 },
  reading: { travel: 42, restOpacity: 0.72, turnOpacity: 0.28 },
  print: { durationMs: 360, leaderMs: 220, staggerMs: 60 },
  sound: { volume: 0.18, path: '/sfx/page.mp3' },
  fallback: { duration: 280, risePx: 8, initialOpacity: 0.4 },
};

const { rest, lift, mid, overshoot, settle } = bookPoses;
export const leafPoses = [rest, lift, { ...lift, at: bookMotion.liftHoldUntil }, mid, overshoot, settle];
export const leafPoseStops = leafPoses.map(({ at }) => at);
