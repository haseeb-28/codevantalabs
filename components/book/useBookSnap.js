import { useCallback, useEffect, useRef } from 'react';
import { animate } from 'motion';
import { bookMotion } from '@/lib/bookMotion';
import { getSnapDestination, getSpreadStop } from './bookMath';

const { bezier, snap } = bookMotion;

function measure(track) {
  const viewport = document.documentElement;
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

export default function useBookSnap(track, count, enhanced) {
  const animation = useRef(null);
  const writtenY = useRef(0);
  const interrupt = useRef(null);

  const scrollTo = useCallback((destination) => {
    animation.current?.stop();
    writtenY.current = window.scrollY;
    animation.current = animate(writtenY.current, Math.round(destination), {
      ease: bezier,
      duration: snap.duration,
      onUpdate: (top) => {
        if (Math.abs(window.scrollY - writtenY.current) > snap.pixelTolerance) {
          interrupt.current?.();
          return;
        }
        writtenY.current = Math.round(top);
        window.scrollTo({ top: writtenY.current, behavior: 'instant' });
      },
      onComplete: () => { animation.current = null; },
    });
  }, []);

  useEffect(() => {
    if (!enhanced || count < 2) return;
    let timer;
    let pointerDown = false;
    let movedWhileHeld = false;
    let interrupted = false;
    const nativeScrollEnd = 'onscrollend' in document;

    function settle(event) {
      if (event && event.target !== window && event.target !== document) return;
      if (animation.current || pointerDown || document.querySelector('dialog[open]')) return;
      if (!event?.detail?.lenisScrollEnd && document.documentElement.classList.contains('lenis-smooth')) {
        if (!event) schedule();
        return;
      }
      clearTimeout(timer);
      interrupted = false;

      const { start, distance } = measure(track.current);
      const position = window.scrollY - start;
      if (position <= 0 || position >= distance) return;

      const rest = getSnapDestination(position / distance, count);
      if (!rest) return;
      // Put the integer scroll position inside the pause, even if a boundary falls between pixels.
      const inset = rest.forward ? snap.restInsetPx : -snap.restInsetPx;
      const target = !rest.forward && rest.progress === 0
        ? Math.floor(start)
        : start + Math.max(0, Math.min(distance, rest.progress * distance + inset));
      scrollTo(target);
    }

    function schedule() {
      clearTimeout(timer);
      timer = window.setTimeout(settle, snap.debounceMs);
    }

    function onScroll() {
      // Native scrollbar drags do not consistently deliver pointer events to the document.
      if (animation.current && Math.abs(window.scrollY - writtenY.current) > snap.pixelTolerance) {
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
        animation.current.stop();
        animation.current = null;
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
    window.addEventListener('scroll', onScroll, { passive: true, signal });
    if (nativeScrollEnd) window.addEventListener('scrollend', settle, { capture: true, signal });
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
      animation.current?.stop();
      animation.current = null;
    };
  }, [count, enhanced, scrollTo, track]);

  return (index) => {
    const { start, distance } = measure(track.current);
    scrollTo(start + distance * getSpreadStop(index, count));
  };
}
