import Image from 'next/image';
import { useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { bookMotion } from '@/lib/bookMotion';
import { LeafLighting, useLeafPose } from './BookLeaf';

function CoverFront() {
  return (
    <div className="book-hardcover">
      <Image src="/logo-emblem.webp" alt="" width={97} height={80} loading="lazy" />
      <span>Selected Work</span>
    </div>
  );
}

export default function CoverLeaf(props) {
  if (props.enhanced) return <AnimatedCover {...props} />;
  return (
    <div className="book-leaf book-cover-leaf" style={{ zIndex: props.count }}>
      <div className="book-front"><CoverFront /></div>
    </div>
  );
}

function AnimatedCover({ progress, peel, count, spread, promoted }) {
  const { t, transform, zIndex, ...lighting } = useLeafPose({
    timelineIndex: 0, count, progress, peel, canPeel: spread < 0,
  });
  const liningOpacity = useTransform(t, bookMotion.cover.liningAt, [1, 0]);
  return (
    <m.div className="book-leaf book-cover-leaf" data-promoted={promoted || undefined} style={{ transform, zIndex }}>
      <div className="book-front" inert={spread >= 0}>
        <CoverFront />
        <LeafLighting {...lighting} />
      </div>
      <div className="book-back" aria-hidden="true">
        <m.div className="book-cover-lining" style={{ opacity: liningOpacity }}>
          <LeafLighting {...lighting} />
        </m.div>
      </div>
    </m.div>
  );
}
