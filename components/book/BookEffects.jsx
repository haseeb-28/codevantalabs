import { useMotionValue, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { bookMotion } from '@/lib/bookMotion';
import { getLeafTurn, getSpread, getTurnState } from './bookMath';

const { finalBump, firstLift, lighting, ribbon, stack, reveal } = bookMotion;

export function BookEffects({ progress, count, enhanced, hasCover, children, landing, full }) {
  if (!enhanced) return <div className="book-motion-shell"><div className="book-slide">{children}</div></div>;
  if (!full) return <RigidEffects progress={progress} count={count} hasCover={hasCover}>{children}</RigidEffects>;
  return <AnimatedEffects progress={progress} count={count} hasCover={hasCover} landing={landing} full={full}>{children}</AnimatedEffects>;
}

function RigidEffects({ progress, count, hasCover, children }) {
  const firstTurn = useTransform(progress, (value) => getLeafTurn(value, 0, count));
  const slide = useTransform(firstTurn, bookMotion.cover.slideAt, bookMotion.cover.slideX);
  const open = useTransform(firstTurn, bookMotion.cover.boardAt, [0, 1]);
  return (
    <div className="book-motion-shell">
      <m.div className="book-slide" style={{ x: hasCover ? slide : 0 }}>
        <div className="book-cast-shadow" aria-hidden="true" />
        <m.div className="book-board book-board-left" style={{ opacity: hasCover ? open : 1 }} aria-hidden="true" />
        <div className="book-board book-board-right" aria-hidden="true" />
        <m.div className="book-ribbon" style={{ opacity: hasCover ? open : 1 }} aria-hidden="true" />
        <m.div className="book-edge book-edge-left" style={{ opacity: hasCover ? open : 1 }} aria-hidden="true" />
        <div className="book-edge book-edge-right" aria-hidden="true" />
        {children}
      </m.div>
    </div>
  );
}

function AnimatedEffects({ progress, count, hasCover, children, landing, full }) {
  const firstTurn = useTransform(progress, (value) => getLeafTurn(value, 0, count));
  const finalTurn = useTransform(progress, (value) => getLeafTurn(value, count - 2, count));
  const t = useTransform(progress, (value) => getTurnState(value, count).t);
  const turned = useTransform(progress, (value) => {
    const turn = getTurnState(value, count);
    return Math.max(0, turn.index + turn.t - Number(hasCover)) / Math.max(1, count - 1 - Number(hasCover));
  });
  const slide = useTransform(firstTurn, bookMotion.cover.slideAt, bookMotion.cover.slideX);
  const open = useTransform(firstTurn, bookMotion.cover.boardAt, [0, 1]);
  const shadowScale = useTransform(open, [0, 1], [0.5, 1]);
  const y = useTransform(firstTurn, firstLift.at, firstLift.y);
  const scale = useTransform(finalTurn, finalBump.at, finalBump.scale);
  const overlay = useTransform(t, [0, bookMotion.liftHoldUntil, reveal.start, 1], [0, lighting.surroundings, lighting.surroundings, 0]);
  const ribbonAngle = useTransform(t, ribbon.at, ribbon.angle);
  const castX = useTransform(t, lighting.castAt, lighting.castX);
  const castY = useTransform(t, lighting.castAt, lighting.castY);
  const leftStack = useTransform(turned, [0, 1], [stack.emptyScale, stack.fullScale]);
  const rightStack = useTransform(turned, [0, 1], [stack.fullScale, stack.emptyScale]);
  const emphasis = useTransform(() => {
    const target = landing.get();
    return target == null || getTurnState(progress.get(), count).index === target ? 1 : bookMotion.jump.travelExaggeration;
  });
  const travelCastX = useTransform(() => castX.get() * emphasis.get());
  const travelCastY = useTransform(() => castY.get() * emphasis.get());
  const travelRibbon = useTransform(() => ribbonAngle.get() * emphasis.get());
  const travelOverlay = useTransform(() => overlay.get() * emphasis.get());
  const travelScale = useTransform(() => 1 + (scale.get() - 1) * emphasis.get());
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const specular = useMotionValue('50%');
  const springX = useSpring(targetX, bookMotion.tilt);
  const springY = useSpring(targetY, bookMotion.tilt);
  const tiltX = useTransform(() => {
    const angle = springX.get();
    const turn = t.get();
    return turn === 0 || turn === 1 ? Math.max(-bookMotion.tilt.x, Math.min(bookMotion.tilt.x, angle)) : 0;
  });
  const tiltY = useTransform(() => {
    const angle = springY.get();
    const turn = t.get();
    return turn === 0 || turn === 1 ? Math.max(-bookMotion.tilt.y, Math.min(bookMotion.tilt.y, angle)) : 0;
  });
  const lightX = useTransform(progress, (value) => `${(getSpread(value, count) / Math.max(1, count - 1) - 0.5) * bookMotion.reading.travel}%`);
  const lightOpacity = useTransform(t, [0, 0.5, 1], [bookMotion.reading.restOpacity, bookMotion.reading.turnOpacity, bookMotion.reading.restOpacity]);

  return (
    <m.div className="book-motion-shell" style={{ y: hasCover ? y : 0, scale: travelScale, '--book-specular': specular }}
      onPointerMove={full ? (event) => {
        if (event.pointerType === 'touch' || !window.matchMedia('(any-pointer: fine)').matches) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        const resting = t.get() === 0 || t.get() === 1;
        targetX.set(resting ? (0.5 - y) * 2 * bookMotion.tilt.x : 0);
        targetY.set(resting ? (x - 0.5) * 2 * bookMotion.tilt.y : 0);
        specular.set(`${x * 100}%`);
      } : undefined}
      onPointerLeave={full ? () => { targetX.set(0); targetY.set(0); specular.set('50%'); } : undefined}>
      {full && <m.div className="book-reading-light" style={{ x: lightX, opacity: lightOpacity }} aria-hidden="true" />}
      <m.div className="book-slide" style={{ x: hasCover ? slide : 0, rotateX: full ? tiltX : 0, rotateY: full ? tiltY : 0 }}>
        {full && <m.div className="book-surroundings" style={{ opacity: travelOverlay }} aria-hidden="true" />}
        <m.div className="book-cast-shadow" style={{ x: full ? travelCastX : 0, y: full ? travelCastY : 0, scaleX: hasCover ? shadowScale : 1 }} aria-hidden="true" />
        <m.div className="book-board book-board-left" style={{ opacity: hasCover ? open : 1 }} aria-hidden="true" />
        <div className="book-board book-board-right" aria-hidden="true" />
        <m.div className="book-ribbon" style={{ rotate: full ? travelRibbon : 0, opacity: hasCover ? open : 1 }} aria-hidden="true" />
        <m.div className="book-edge book-edge-left" style={{ scaleX: leftStack, opacity: hasCover ? open : 1 }} aria-hidden="true" />
        <m.div className="book-edge book-edge-right" style={{ scaleX: rightStack }} aria-hidden="true" />
        {children}
      </m.div>
    </m.div>
  );
}

export function SpreadRange({ progress, count, enhanced, children, landing }) {
  const t = useTransform(progress, (value) => getTurnState(value, count).t);
  const pulse = useTransform(t, [reveal.start, reveal.folioPeak, 1], [1, reveal.folioScale, 1]);
  const scale = useTransform(() => {
    const target = landing.get();
    const amount = target == null || getTurnState(progress.get(), count).index === target ? 1 : bookMotion.jump.travelExaggeration;
    return 1 + (pulse.get() - 1) * amount;
  });
  return <m.span style={enhanced ? { scale } : undefined}>{children}</m.span>;
}
