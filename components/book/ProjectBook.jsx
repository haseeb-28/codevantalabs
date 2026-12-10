'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { animate, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { bookMotion } from '@/lib/bookMotion';
import { folio, getLeafProgress, getLeafTurn, getReadableSpread, getSpread, getTurnState } from './bookMath';
import { BookEffects, SpreadRange } from './BookEffects';
import BookLeaf from './BookLeaf';
import CoverLeaf from './CoverLeaf';
import TextPage from './TextPage';
import useBookSnap from './useBookSnap';
import { preloadPlate } from './plateImage';

const query = '(min-width: 1280px) and (prefers-reduced-motion: no-preference)';
const getSnapshot = () => window.matchMedia(query).matches && CSS.supports('transform-style', 'preserve-3d');
const getServerSnapshot = () => false;
const { fallback, hover, layers, mouse, perspectivePx, scrollSvhPerTurn } = bookMotion;

function subscribe(callback) {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

export default function ProjectBook({ entries, onOpen }) {
  const track = useRef(null);
  const group = useRef(null);
  const enhanced = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [{ spread, readable, turning, direction }, setPage] = useState({
    spread: -1, readable: -1, turning: -1, direction: 1,
  });
  const [hasTurned, setHasTurned] = useState(false);
  const count = entries.length;
  // The cover occupies the first scroll segment and the project count stays unchanged.
  const timelineCount = count + 1;
  const peel = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start start', 'end end'],
    trackContentSize: true,
  });
  const goToSpread = useBookSnap(track, timelineCount, enhanced);
  const coverTurn = useTransform(scrollYProgress, (progress) => getLeafTurn(progress, 0, timelineCount));
  const baseOpacity = useTransform(coverTurn, bookMotion.cover.liningAt, [0, 1]);
  const baseRise = useTransform(coverTurn, bookMotion.cover.liningAt, [bookMotion.reveal.rise, 0]);

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!enhanced) return;
    const spread = getSpread(progress, timelineCount) - 1;
    const readable = getReadableSpread(progress, timelineCount) - 1;
    const { index, t } = getTurnState(progress, timelineCount);
    const turning = t > 0 && t < 1 ? index : -1;
    const direction = progress < scrollYProgress.getPrevious() ? -1 : 1;
    setPage((previous) => (
      previous.spread === spread && previous.readable === readable && previous.turning === turning && previous.direction === direction
        ? previous : { spread, readable, turning, direction }
    ));
    if (!hasTurned && getLeafProgress(progress, 0, timelineCount) >= mouse.stopAfter) setHasTurned(true);
  });

  useEffect(() => {
    if (enhanced && turning >= 0) preloadPlate(entries[turning - (direction < 0 ? 1 : 0)]);
  }, [direction, enhanced, entries, turning]);

  useEffect(() => {
    if (!enhanced) return;
    return () => {
      peel.stop();
      peel.set(0);
    };
  }, [enhanced, peel]);

  useEffect(() => {
    if (enhanced || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
    const faces = [...track.current.querySelectorAll('.book-face')];
    const observer = new IntersectionObserver((observations) => {
      for (const { target, isIntersecting } of observations) {
        if (!isIntersecting) continue;
        target.dataset.entered = 'true';
        observer.unobserve(target);
      }
    });
    faces.forEach((face) => observer.observe(face));
    return () => {
      observer.disconnect();
      faces.forEach((face) => { delete face.dataset.entered; });
    };
  }, [enhanced]);

  const onKeyDown = (event) => {
    if (!enhanced || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = spread + (event.key === 'ArrowRight' ? 1 : -1);
    if (next < -1 || next >= count) return;
    event.preventDefault();
    group.current.focus({ preventScroll: true });
    goToSpread(next + 1);
  };

  const firstPage = spread * 2 + 2;
  const promoted = (index) => turning >= 0 && (index === turning || index === turning + direction);
  return (
    <div ref={track} className="book-track" style={{
      '--book-turns': count,
      '--book-turn-distance': `${scrollSvhPerTurn}svh`,
      '--book-perspective': `${perspectivePx}px`,
      '--book-face-depth': `${layers.faceOffsetPx}px`,
      '--book-closed-x': bookMotion.cover.slideX[0],
      '--book-fallback-duration': `${fallback.duration}ms`,
      '--book-fallback-rise': `${fallback.risePx}px`,
      '--book-fallback-opacity': fallback.initialOpacity,
    }}>
      <div
        ref={group}
        className="book-stage"
        role="group"
        aria-roledescription="book"
        aria-label="Selected projects"
        tabIndex={enhanced ? 0 : undefined}
        onKeyDown={onKeyDown}
      >
        <BookEffects progress={scrollYProgress} count={timelineCount} enhanced={enhanced}>
          <div className="book-spread">
            <CoverLeaf progress={scrollYProgress} peel={peel} count={timelineCount} spread={spread} enhanced={enhanced} promoted={promoted(0)} />
            <m.div className="book-face book-base" inert={enhanced && (spread !== 0 || readable !== 0)}
              style={enhanced ? { opacity: baseOpacity } : undefined}>
              <TextPage project={entries[0]} index={0} onOpen={onOpen} enhanced={enhanced}
                revealStyle={enhanced ? { y: baseRise } : undefined} />
            </m.div>
            {entries.map((project, index) => (
              <BookLeaf
                key={project.id}
                project={project}
                next={entries[index + 1]}
                index={index}
                count={timelineCount}
                progress={scrollYProgress}
                peel={peel}
                spread={spread}
                readable={readable}
                promoted={promoted(index + 1)}
                enhanced={enhanced}
                onOpen={onOpen}
              />
            ))}
          </div>
          {enhanced && (
            <span
              className="book-peel-corner"
              aria-hidden="true"
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                  animate(peel, 1, { duration: hover.duration, ease: bookMotion.bezier });
                }
              }}
              onPointerLeave={() => animate(peel, 0, { duration: hover.duration, ease: bookMotion.bezier })}
            />
          )}
        </BookEffects>
        <div className="book-controls">
          <div className="book-scroll-hint">
            <m.svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
              animate={enhanced && !hasTurned ? { y: mouse.y } : { y: 0 }}
              transition={enhanced && !hasTurned
                ? { duration: mouse.duration, repeat: Infinity, repeatDelay: mouse.pause, ease: bookMotion.bezier }
                : { duration: 0 }}
            >
              <rect x="6.5" y="3" width="11" height="18" rx="5.5" />
              <path d="M12 7v4" strokeLinecap="round" />
            </m.svg>
            Scroll to turn the page
          </div>
          <div className="book-spread-status" aria-hidden="true">
            <SpreadRange progress={scrollYProgress} count={timelineCount} enhanced={enhanced}>
              {spread < 0 ? 'Cover' : `Pages ${folio(firstPage)} to ${folio(firstPage + 1)}`}
            </SpreadRange>
            <span className="book-dots">
              {entries.map(({ id }, index) => <span key={id} data-current={spread === index} />)}
            </span>
          </div>
          <a className="book-skip" href="#browse-all-projects">Skip to all projects</a>
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {enhanced && (readable < 0 ? 'Cover: Selected Work' : `Project ${readable + 1} of ${count}: ${entries[readable].title}`)}
        </p>
      </div>
    </div>
  );
}
