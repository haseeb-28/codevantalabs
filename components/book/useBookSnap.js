import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motionValue } from 'motion';
import { bookMotion } from '@/lib/bookMotion';
import { getSnapDestination, getSpread, getSpreadStop } from './bookMath';

const { bezier, snap } = bookMotion;

function measure(track, container) {
  const viewport = container ?? document.documentElement;
  // Match useScroll's document offsets. Transformed ancestors and fractional rects
  // can otherwise put the stop on the turning side of the boundary.
  let start = 0;
  for (let node = track; node && node !== viewport; node = node.offsetParent) {
    start += node.offsetTop;
  }
  return {
    start,
    distance: track.clientHeight - viewport.clientHeight,
  };
}

export default function useBookSnap(track, count, enhanced, container) {
  const animation = useRef(null);
  const writtenY = useRef(0);
  const interrupt = useRef(null);
  const [landing] = useState(() => motionValue(null));

  const stop = useCallback(() => {
    animation.current?.stop();
    animation.current = null;
    landing.set(null);
  }, [landing]);

  const scrollTo = useCallback((scroller, destination, duration = snap.duration, landingLeaf = null) => {
    const read = () => scroller === window ? window.scrollY : scroller.scrollTop;
    stop();
    landing.set(landingLeaf);
    writtenY.current = read();
    animation.current = animate(writtenY.current, Math.round(destination), {
      ease: bezier,
      duration,
      onUpdate: (top) => {
        if (Math.abs(read() - writtenY.current) > snap.pixelTolerance) {
          interrupt.current?.();
          return;
        }
        writtenY.current = Math.round(top);
        scroller.scrollTo({ top: writtenY.current, behavior: 'instant' });
      },
      onComplete: () => { animation.current = null; landing.set(null); },
    });
  }, [landing, stop]);

  useEffect(() => {
    if (!enhanced || count < 2) return;
    const scroller = container?.current ?? window;
    const read = () => scroller === window ? window.scrollY : scroller.scrollTop;
    let timer;
    let pointerDown = false;
    let movedWhileHeld = false;
    let interrupted = false;
    const nativeScrollEnd = 'onscrollend' in document;

    function settle(event) {
      if (event && event.target !== scroller && (scroller !== window || event.target !== document)) return;
      if (animation.current || pointerDown || document.querySelector('.case-dialog[open]') || (!container && document.querySelector('.library-dialog[open]'))) return;
      if (!container && !event?.detail?.lenisScrollEnd && document.documentElement.classList.contains('lenis-smooth')) {
        if (!event) schedule();
        return;
      }
      clearTimeout(timer);
      interrupted = false;

      const { start, distance } = measure(track.current, container?.current);
      const position = read() - start;
      if (position <= 0 || position >= distance) return;

      const rest = getSnapDestination(position / distance, count);
      if (!rest) return;
      // Put the integer scroll position inside the pause, even if a boundary falls between pixels.
      const inset = rest.forward ? snap.restInsetPx : -snap.restInsetPx;
      const target = !rest.forward && rest.progress === 0
        ? Math.floor(start)
        : start + Math.max(0, Math.min(distance, rest.progress * distance + inset));
      scrollTo(scroller, target);
    }

    function schedule() {
      clearTimeout(timer);
      timer = window.setTimeout(settle, snap.debounceMs);
    }

    function onScroll() {
      // Native scrollbar drags do not consistently deliver pointer events to the document.
      if (animation.current && Math.abs(read() - writtenY.current) > snap.pixelTolerance) {
        cancel();
      }
      if (pointerDown && !animation.current) movedWhileHeld = true;
      // Scrollend leads when it fires. Debouncing also covers scroll sources that
      // don't emit it reliably, including scroll writes interrupted by the scrollbar.
      if (!animation.current) schedule();
    }

    function cancel() {
      clearTimeout(timer);
      if (animation.current) {
        stop();
        interrupted = true;
      }
      if (interrupted) schedule();
    }

    function hold() {
      pointerDown = true;
      movedWhileHeld = Boolean(animation.current);
      cancel();
    }

    function release() {
      pointerDown = false;
      if (movedWhileHeld) schedule();
      movedWhileHeld = false;
    }

    const events = new AbortController();
    const signal = events.signal;
    interrupt.current = cancel;
    scroller.addEventListener('scroll', onScroll, { passive: true, signal });
    if (nativeScrollEnd) scroller.addEventListener('scrollend', settle, { capture: true, signal });
    for (const event of ['wheel', 'touchstart', 'touchmove', 'keydown']) {
      window.addEventListener(event, cancel, { capture: true, passive: true, signal });
    }
    window.addEventListener('pointerdown', hold, { capture: true, signal });
    window.addEventListener('pointerup', release, { capture: true, signal });
    window.addEventListener('pointercancel', release, { capture: true, signal });
    window.addEventListener('blur', release, { signal });

    return () => {
      events.abort();
      interrupt.current = null;
      clearTimeout(timer);
      stop();
    };
  }, [container, count, enhanced, scrollTo, stop, track]);

  function scrub(progress) {
    const { start, distance } = measure(track.current, container?.current);
    const scroller = container?.current ?? window;
    if (progress === undefined) {
      const position = scroller === window ? window.scrollY : scroller.scrollTop;
      return distance > 0 ? Math.max(0, Math.min(1, (position - start) / distance)) : 0;
    }
    stop();
    scroller.scrollTo({ top: start + distance * Math.max(0, Math.min(1, progress)), behavior: 'instant' });
  }

  function goToSpread(index, instant = false) {
    const { start, distance } = measure(track.current, container?.current);
    const top = start + distance * getSpreadStop(index, count);
    const scroller = container?.current ?? window;
    if (instant) {
      stop();
      scroller.scrollTo({ top, behavior: 'instant' });
      return;
    }
    const from = getSpread(scrub(), count);
    const crossed = Math.abs(from - index);
    const { base, perSpread, max } = bookMotion.jump;
    const duration = container ? Math.min(max, base + perSpread * crossed) : snap.duration;
    scrollTo(scroller, top, duration, container && crossed > 1 ? (index > from ? index - 1 : index) : null);
  }

  return { goToSpread, scrub, landing };
}
