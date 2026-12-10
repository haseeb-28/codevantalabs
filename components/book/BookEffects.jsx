import { useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { bookMotion } from '@/lib/bookMotion';
import { getLeafTurn, getTurnState } from './bookMath';

const { finalBump, firstLift, lighting, ribbon, stack, reveal } = bookMotion;

export function BookEffects({ progress, count, enhanced, children }) {
  if (!enhanced) return <div className="book-motion-shell"><div className="book-slide">{children}</div></div>;
  return <AnimatedEffects progress={progress} count={count}>{children}</AnimatedEffects>;
}

function AnimatedEffects({ progress, count, children }) {
  const firstTurn = useTransform(progress, (value) => getLeafTurn(value, 0, count));
  const finalTurn = useTransform(progress, (value) => getLeafTurn(value, count - 2, count));
  const t = useTransform(progress, (value) => getTurnState(value, count).t);
  const turned = useTransform(progress, (value) => {
    const turn = getTurnState(value, count);
    return Math.max(0, turn.index + turn.t - 1) / Math.max(1, count - 2);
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

  return (
    <m.div className="book-motion-shell" style={{ y, scale }}>
      <m.div className="book-slide" style={{ x: slide }}>
        <m.div className="book-surroundings" style={{ opacity: overlay }} aria-hidden="true" />
        <m.div className="book-cast-shadow" style={{ x: castX, y: castY, scaleX: shadowScale }} aria-hidden="true" />
        <m.div className="book-board book-board-left" style={{ opacity: open }} aria-hidden="true" />
        <div className="book-board book-board-right" aria-hidden="true" />
        <m.div className="book-ribbon" style={{ rotate: ribbonAngle, opacity: open }} aria-hidden="true" />
        <m.div className="book-edge book-edge-left" style={{ scaleX: leftStack, opacity: open }} aria-hidden="true" />
        <m.div className="book-edge book-edge-right" style={{ scaleX: rightStack }} aria-hidden="true" />
        {children}
      </m.div>
    </m.div>
  );
}

export function SpreadRange({ progress, count, enhanced, children }) {
  const t = useTransform(progress, (value) => getTurnState(value, count).t);
  const scale = useTransform(t, [reveal.start, reveal.folioPeak, 1], [1, reveal.folioScale, 1]);
  return <m.span style={enhanced ? { scale } : undefined}>{children}</m.span>;
}
