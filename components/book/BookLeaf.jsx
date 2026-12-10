import { useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { bookMotion, bookPoses, leafPoses, leafPoseStops } from '@/lib/bookMotion';
import { getLeafTurn, getTurnState } from './bookMath';
import PlatePage from './PlatePage';
import TextPage from './TextPage';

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

export function useLeafPose({ timelineIndex, count, progress, peel, canPeel }) {
  const t = useTransform(progress, (value) => getLeafTurn(value, timelineIndex, count));
  const rotateY = useTransform(t, leafPoseStops, angles);
  const translateZ = useTransform(t, leafPoseStops, depths);
  const skewY = useTransform(t, leafPoseStops, skews);
  const scaleX = useTransform(t, leafPoseStops, scales);
  const zIndex = useTransform(t, (value) => {
    if (value === 0) return count - timelineIndex;
    return value === 1 ? timelineIndex : count + 1;
  });
  const transform = useTransform(() => {
    const value = t.get();
    const arcWeight = Math.min(1, Math.max(0, (value - liftHoldUntil) / (bookPoses.mid.at - liftHoldUntil)));
    const lift = Math.sin(value * Math.PI) * arcWeight;
    const depth = zIndex.get() * layers.leafSpacingPx + translateZ.get() + lift * arc.depth;
    const current = getTurnState(progress.get(), count);
    const resting = current.t === 0 || current.t === 1;
    const peelAmount = peel.get();
    const hoverAngle = resting && canPeel ? peelAmount * hover.degrees : 0;
    return `translate3d(0, ${lift * arc.rise}px, ${depth}px) rotateY(${rotateY.get() + hoverAngle}deg) skewY(${skewY.get()}deg) scaleX(${scaleX.get()})`;
  });
  const shadow = useTransform(rotateY, lighting.angles, [0, lighting.shadow, 0]);
  const light = useTransform(rotateY, lighting.angles, [0, lighting.highlight, 0]);
  const sweep = useTransform(t, [0, 1], [`${-lighting.sweepPercent}%`, `${lighting.sweepPercent}%`]);
  return { t, transform, zIndex, light, shadow, sweep };
}

export default function BookLeaf(props) {
  if (props.enhanced) return <AnimatedLeaf {...props} />;
  const { project, next, index, onOpen, count } = props;
  return (
    <div className="book-leaf" style={{ zIndex: count - index - 1 }}>
      <div className="book-face book-front"><PlatePage project={project} index={index} /></div>
      {next && <div className="book-face book-back"><TextPage project={next} index={index + 1} onOpen={onOpen} /></div>}
    </div>
  );
}

function AnimatedLeaf({ project, next, index, count, progress, peel, spread, readable, promoted, onOpen }) {
  const { t, transform, zIndex, ...lighting } = useLeafPose({
    timelineIndex: index + 1, count, progress, peel, canPeel: spread === index,
  });
  const textOpacity = useTransform(t, [reveal.start, 1], [0, 1]);
  const textY = useTransform(t, [reveal.start, 1], [reveal.rise, 0]);
  const arriving = useTransform(progress, (value) => getLeafTurn(value, index, count));
  const frontFolio = useTransform(arriving, [reveal.start, reveal.folioPeak, 1], [1, reveal.folioScale, 1]);
  const backFolio = useTransform(t, [reveal.start, reveal.folioPeak, 1], [1, reveal.folioScale, 1]);

  return (
    <m.div className="book-leaf" data-promoted={promoted || undefined} style={{ transform, zIndex }}>
      <div className="book-face book-front" inert={spread !== index}>
        <PlatePage project={project} index={index} folioScale={frontFolio} />
        <LeafLighting {...lighting} />
      </div>
      {next && (
        <div className="book-face book-back" inert={spread !== index + 1}>
          <TextPage
            project={next}
            index={index + 1}
            onOpen={onOpen}
            enhanced
            ready={readable === index + 1}
            revealStyle={{ opacity: textOpacity, y: textY }}
            folioScale={backFolio}
          />
          <LeafLighting {...lighting} />
        </div>
      )}
    </m.div>
  );
}
