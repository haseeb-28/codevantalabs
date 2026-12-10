import { useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { bookMotion, bookPoses, leafPoses, leafPoseStops } from '@/lib/bookMotion';
import { getLeafTurn, getTurnState, rigidLeafAngle } from './bookMath';
import { usePageCurl } from './usePageCurl';

const angles = leafPoses.map(({ rotateY }) => rotateY);
const depths = leafPoses.map(({ translateZ }) => translateZ);
const skews = leafPoses.map(({ skewY }) => skewY);
const scales = leafPoses.map(({ scaleX }) => scaleX);
const { arc, hover, layers, lighting, liftHoldUntil, reveal } = bookMotion;

export function LeafLighting({ light, shadow, sweep }) {
  return (
    <div className="book-leaf-lighting" aria-hidden="true">
      <m.span className="book-leaf-shadow" style={{ opacity: shadow, x: sweep }} />
      <m.span className="book-leaf-highlight" style={{ opacity: light, x: sweep }} />
    </div>
  );
}

export function useLeafPose({ timelineIndex, count, progress, peel, canPeel, canPeelBack, landing, full }) {
  const t = useTransform(progress, (value) => getLeafTurn(value, timelineIndex, count));
  const rotateY = useTransform(t, leafPoseStops, angles);
  const translateZ = useTransform(t, leafPoseStops, depths);
  const skewY = useTransform(t, leafPoseStops, skews);
  const scaleX = useTransform(t, leafPoseStops, scales);
  const anticipation = useTransform(t, [0, bookPoses.lift.at, liftHoldUntil, bookPoses.mid.at],
    [0, bookPoses.lift.rotateY, bookPoses.lift.rotateY, 0]);
  const strength = useTransform(() => {
    const target = landing?.get();
    return target == null || target === timelineIndex ? 1 : bookMotion.jump.travelExaggeration;
  });
  const zIndex = useTransform(t, (value) => {
    if (value === 0) return count - timelineIndex;
    return value === 1 ? timelineIndex : count + 1;
  });
  const transform = useTransform(() => {
    const value = t.get();
    const arcWeight = Math.min(1, Math.max(0, (value - liftHoldUntil) / (bookPoses.mid.at - liftHoldUntil)));
    const lift = Math.sin(value * Math.PI) * arcWeight;
    const amount = full ? strength.get() : 0;
    const depth = zIndex.get() * layers.leafSpacingPx + (translateZ.get() + lift * arc.depth) * amount;
    const current = getTurnState(progress.get(), count);
    const resting = current.t === 0 || current.t === 1;
    const peelAmount = peel.get();
    const hoverAngle = resting && ((canPeel && peelAmount > 0) || (canPeelBack && peelAmount < 0))
      ? peelAmount * hover.degrees : 0;
    const angle = rotateY.get();
    const rotate = angle < -180 ? -180 + (angle + 180) * amount : angle - anticipation.get() * (1 - amount);
    return `translate3d(0, ${lift * arc.rise * amount}px, ${depth}px) rotateY(${rotate + hoverAngle}deg) skewY(${skewY.get() * amount}deg) scaleX(${1 + (scaleX.get() - 1) * amount})`;
  });
  const shadow = useTransform(rotateY, lighting.angles, [0, lighting.shadow, 0]);
  const light = useTransform(rotateY, lighting.angles, [0, lighting.highlight, 0]);
  const travelShadow = useTransform(() => shadow.get() * strength.get());
  const travelLight = useTransform(() => light.get() * strength.get());
  const sweep = useTransform(() => `${(2 * t.get() - 1) * lighting.sweepPercent * strength.get()}%`);
  return { t, transform, zIndex, light: travelLight, shadow: travelShadow, sweep, strength };
}

export default function BookLeaf(props) {
  if (props.enhanced) return props.full ? <AnimatedLeaf {...props} /> : <RigidLeaf {...props} />;
  const { front, back, timelineIndex, count } = props;
  return (
    <div className="book-leaf" style={{ zIndex: count - timelineIndex }}>
      <div className="book-face book-front">{front({})}</div>
      {back && <div className="book-face book-back">{back({})}</div>}
    </div>
  );
}

export function useRigidPose({ timelineIndex, count, progress, peel, canPeel, canPeelBack }) {
  const t = useTransform(progress, (value) => getLeafTurn(value, timelineIndex, count));
  const zIndex = useTransform(t, (value) => value === 0 ? count - timelineIndex : value === 1 ? timelineIndex : count + 1);
  const transform = useTransform(() => {
    const turn = t.get();
    const amount = peel.get();
    const corner = (turn === 0 && canPeel && amount > 0) || (turn === 1 && canPeelBack && amount < 0);
    return `translateZ(${zIndex.get() * layers.leafSpacingPx}px) rotateY(${rigidLeafAngle(turn) + (corner ? amount * hover.degrees : 0)}deg)`;
  });
  return { t, transform, zIndex };
}

function RigidLeaf({ front, back, index, timelineIndex, count, progress, peel, spread, readable, leftPeel, promoted }) {
  const { transform, zIndex } = useRigidPose({
    timelineIndex, count, progress, peel, canPeel: spread === index, canPeelBack: leftPeel && spread === index + 1,
  });
  return (
    <m.div className="book-leaf" data-promoted={promoted || undefined} style={{ transform, zIndex }}>
      <div className="book-face book-front" inert={spread !== index}>{front({})}</div>
      {back && <div className="book-face book-back" inert={spread !== index + 1}>
        {back({ enhanced: true, ready: readable === index + 1 })}
      </div>}
    </m.div>
  );
}

function AnimatedLeaf({ front, back, index, timelineIndex, count, progress, peel, spread, readable, promoted, leftPeel, landing, full, curl }) {
  const root = useRef(null);
  const { t, transform, zIndex, strength, ...lighting } = useLeafPose({
    timelineIndex, count, progress, peel, canPeel: spread === index,
    canPeelBack: leftPeel && spread === index + 1, landing, full,
  });
  usePageCurl(root, t, curl);
  const textOpacity = useTransform(t, [reveal.start, 1], [0, 1]);
  const textY = useTransform(t, [reveal.start, 1], [reveal.rise, 0]);
  const arriving = useTransform(progress, (value) => getLeafTurn(value, timelineIndex - 1, count));
  const frontFolio = useTransform(arriving, [reveal.start, reveal.folioPeak, 1], [1, reveal.folioScale, 1]);
  const backFolio = useTransform(t, [reveal.start, reveal.folioPeak, 1], [1, reveal.folioScale, 1]);
  const travelTextY = useTransform(() => textY.get() * strength.get());
  const travelBackFolio = useTransform(() => 1 + (backFolio.get() - 1) * strength.get());
  const travelFrontFolio = useTransform(() => {
    const target = landing.get();
    const amount = target == null || target === timelineIndex - 1 ? 1 : bookMotion.jump.travelExaggeration;
    return 1 + (frontFolio.get() - 1) * amount;
  });

  return (
    <m.div ref={root} className="book-leaf" data-promoted={promoted || undefined} style={{ transform, zIndex }}>
      <div className="book-face book-front" inert={spread !== index}>
        {front({ folioScale: travelFrontFolio })}
        {full && <LeafLighting {...lighting} />}
      </div>
      {back && (
        <div className="book-face book-back" inert={spread !== index + 1}>
          {back({ enhanced: true, ready: readable === index + 1, revealStyle: { opacity: textOpacity, y: travelTextY }, folioScale: travelBackFolio })}
          {full && <LeafLighting {...lighting} />}
        </div>
      )}
    </m.div>
  );
}
