'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { bookMotion } from '@/lib/bookMotion';
import { folio, getLeafProgress, getLeafTurn, getReadableSpread, getSpread, getTurnState } from './bookMath';
import { BookEffects, SpreadRange } from './BookEffects';
import BookLeaf from './BookLeaf';
import CoverLeaf from './CoverLeaf';
import TextPage from './TextPage';
import PlatePage from './PlatePage';
import useBookSnap from './useBookSnap';
import useBookDrag from './useBookDrag';
import { markPrinted, useBookFrameGuard, useBookQuality } from './bookQuality';
import { preloadPlate } from './plateImage';

const { fallback, hover, layers, mouse, perspectivePx, scrollSvhPerTurn } = bookMotion;

export default function BookStage({ spreads, enhanced, hasCover = false, inert, container, onOpen, onBrowse, browseCount, onPrefetch, onSpread, onLand, jumpRef, scrubRef, shellRef, overlay, renderPageTools }) {
  const track = useRef(null);
  const group = useRef(null);
  const stageId = useId();
  const quality = useBookQuality();
  const full = enhanced && quality !== 'lite';
  const curl = full && !inert && quality === 'curl';
  const lastLand = useRef(-1);
  const [printed, setPrinted] = useState(-1);
  const [jumping, setJumping] = useState(false);
  const [{ spread, readable, turning, direction }, setPage] = useState({
    spread: hasCover ? -1 : 0, readable: hasCover ? -1 : 0, turning: -1, direction: 1,
  });
  const [hasTurned, setHasTurned] = useState(false);
  const count = spreads.length;
  // The cover occupies the first scroll segment and the project count stays unchanged.
  const coverOffset = Number(hasCover);
  const timelineCount = count + coverOffset;
  const peel = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: track,
    container,
    offset: ['start start', 'end end'],
    trackContentSize: true,
  });
  const { goToSpread, scrub, landing } = useBookSnap(track, timelineCount, enhanced && !inert, container);
  useBookFrameGuard({ progress: scrollYProgress, count: timelineCount, active: full && !inert, stage: group, curl });
  const dragHandlers = useBookDrag({ enabled: Boolean(container && enhanced), peel, scrub, go: goToSpread, count, spread });
  const coverTurn = useTransform(scrollYProgress, (progress) => getLeafTurn(progress, 0, timelineCount));
  const baseOpacity = useTransform(coverTurn, bookMotion.cover.liningAt, [0, 1]);
  const baseRise = useTransform(coverTurn, bookMotion.cover.liningAt, [bookMotion.reveal.rise, 0]);

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!enhanced) return;
    const spread = getSpread(progress, timelineCount) - coverOffset;
    const readable = getReadableSpread(progress, timelineCount) - coverOffset;
    const { index, t } = getTurnState(progress, timelineCount);
    const turning = t > 0 && t < 1 ? index : -1;
    const direction = progress < scrollYProgress.getPrevious() ? -1 : 1;
    setPage((previous) => (
      previous.spread === spread && previous.readable === readable && previous.turning === turning && previous.direction === direction
        ? previous : { spread, readable, turning, direction }
    ));
    if (!hasTurned && getLeafProgress(progress, 0, timelineCount) >= mouse.stopAfter) setHasTurned(true);
  });
  useMotionValueEvent(landing, 'change', (target) => setJumping(target != null));

  useEffect(() => {
    if (!enhanced || inert || jumping || turning >= 0 || spread < 0 || spread !== readable) return;
    const frame = requestAnimationFrame(() => {
      if (lastLand.current !== spread) {
        lastLand.current = spread;
        onLand?.();
      }
      if (full && markPrinted(`${hasCover ? 'preview' : 'library'}:${spreads[spread].id}`)) setPrinted(spread);
    });
    return () => cancelAnimationFrame(frame);
  }, [enhanced, full, hasCover, inert, jumping, onLand, readable, spread, spreads, turning]);

  useEffect(() => {
    if (enhanced && turning >= 0) preloadPlate(spreads[turning + 1 - coverOffset - (direction < 0 ? 1 : 0)]?.project);
  }, [coverOffset, direction, enhanced, spreads, turning]);

  useEffect(() => {
    onSpread?.(spread);
  }, [onSpread, spread]);

  useEffect(() => {
    if (!jumpRef) return;
    jumpRef.current = (index, instant) => {
      if (enhanced) goToSpread(index + coverOffset, instant);
      else track.current?.querySelector(`[data-book-page="${index}"]`)?.scrollIntoView();
    };
    return () => { jumpRef.current = null; };
  }, [coverOffset, enhanced, goToSpread, jumpRef]);

  useEffect(() => {
    if (!scrubRef) return;
    scrubRef.current = enhanced ? scrub : null;
    return () => { scrubRef.current = null; };
  }, [enhanced, scrub, scrubRef]);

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
    if (container || !enhanced || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const next = spread + (event.key === 'ArrowRight' ? 1 : -1);
    if (next < -coverOffset || next >= count) return;
    event.preventDefault();
    group.current.focus({ preventScroll: true });
    goToSpread(next + coverOffset);
  };

  function page(index, side, motion) {
    const spread = spreads[index];
    const { project } = spread;
    const titleId = `${stageId}-${index}`;
    return (
      <div data-book-page={side === 'left' ? index : undefined} data-print={full && printed === index || undefined} className="book-page-slot">
        {side === 'left' ? project ? <TextPage project={project} index={index} titleId={titleId} onOpen={onOpen} {...motion}>
          {renderPageTools?.(project)}
        </TextPage> : spread.left : project ? <PlatePage project={project} index={index} titleId={titleId} {...motion} /> : spread.right}
      </div>
    );
  }

  const firstPage = spread * 2 + 2;
  const readablePage = spreads[readable];
  const projectNumber = spreads.slice(0, readable + 1).filter(({ project }) => project).length;
  const projectTotal = spreads.filter(({ project }) => project).length;
  const promoted = (index) => turning >= 0 && (index === turning || index === turning + direction);
  return (
    <div ref={track} className="book-track" inert={inert} style={{
      '--book-turns': timelineCount - 1,
      '--book-turn-distance': `${scrollSvhPerTurn}svh`,
      '--book-perspective': `${perspectivePx}px`,
      '--book-face-depth': `${layers.faceOffsetPx}px`,
      '--book-closed-x': bookMotion.cover.slideX[0],
      '--book-fallback-duration': `${fallback.duration}ms`,
      '--book-fallback-rise': `${fallback.risePx}px`,
      '--book-fallback-opacity': fallback.initialOpacity,
      '--book-ink-duration': `${bookMotion.print.durationMs}ms`,
      '--book-leader-duration': `${bookMotion.print.leaderMs}ms`,
      '--book-ink-stagger': `${bookMotion.print.staggerMs}ms`,
    }}>
      <div
        ref={group}
        className="book-stage"
        data-book-quality={full ? 'full' : 'lite'}
        role="group"
        aria-roledescription="book"
        aria-label="Selected projects"
        tabIndex={enhanced ? 0 : undefined}
        onKeyDown={onKeyDown}
      >
        <BookEffects progress={scrollYProgress} count={timelineCount} enhanced={enhanced} hasCover={hasCover} landing={landing} full={full}>
          <div className="book-spread" ref={shellRef} {...dragHandlers}>
            {overlay}
            {hasCover && <CoverLeaf progress={scrollYProgress} peel={peel} count={timelineCount} spread={spread} enhanced={enhanced}
              promoted={promoted(0)} full={full} curl={curl} />}
            <m.div className="book-face book-base" inert={enhanced && (spread !== 0 || readable !== 0)}
              style={enhanced ? { opacity: hasCover ? baseOpacity : 1 } : undefined}>
              {page(0, 'left', { enhanced, revealStyle: enhanced && hasCover ? { y: baseRise } : undefined })}
            </m.div>
            {spreads.map(({ id }, index) => (
              <BookLeaf
                key={id}
                index={index}
                timelineIndex={index + coverOffset}
                count={timelineCount}
                progress={scrollYProgress}
                peel={peel}
                landing={landing}
                leftPeel={Boolean(container)}
                spread={spread}
                readable={readable}
                enhanced={enhanced}
                full={full}
                curl={curl}
                promoted={promoted(index + coverOffset)}
                front={(motion) => page(index, 'right', motion)}
                back={index + 1 < count ? (motion) => page(index + 1, 'left', motion) : undefined}
              />
            ))}
          </div>
          {enhanced && !container && (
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
              animate={full && !hasTurned ? { y: mouse.y } : { y: 0 }}
              transition={full && !hasTurned
                ? { duration: mouse.duration, repeat: Infinity, repeatDelay: mouse.pause, ease: bookMotion.bezier }
                : { duration: 0 }}
            >
              <rect x="6.5" y="3" width="11" height="18" rx="5.5" />
              <path d="M12 7v4" strokeLinecap="round" />
            </m.svg>
            Scroll to turn the page
          </div>
          <div className="book-spread-status" aria-hidden="true">
            {full ? <SpreadRange progress={scrollYProgress} count={timelineCount} enhanced={enhanced} landing={landing}>
              {spread < 0 ? 'Cover' : `Pages ${folio(firstPage)} to ${folio(firstPage + 1)}`}
            </SpreadRange> : <span>{spread < 0 ? 'Cover' : `Pages ${folio(firstPage)} to ${folio(firstPage + 1)}`}</span>}
            <span className="book-dots">
              {spreads.map(({ id }, index) => <span key={id} data-current={spread === index} />)}
            </span>
          </div>
          {onBrowse && (
            <>
              <button type="button" className="book-skip" onClick={onBrowse} onPointerEnter={onPrefetch} onFocus={onPrefetch}>Browse all {browseCount} projects</button>
              <a className="book-skip" href="#past-project-book">Skip past the book</a>
            </>
          )}
        </div>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {enhanced && (readable < 0 ? 'Cover: Selected Work' : readablePage.project
            ? `Project ${projectNumber} of ${projectTotal}: ${readablePage.project.title}` : readablePage.label)}
        </p>
      </div>
    </div>
  );
}
