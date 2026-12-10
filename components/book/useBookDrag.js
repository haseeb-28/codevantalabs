import { useRef } from 'react';
import { animate } from 'motion';
import { bookMotion } from '@/lib/bookMotion';
import { dragDestination } from './libraryNavigation';

const { cornerPx, flickSpeed } = bookMotion.drag;
const textOrControl = 'a, button, input, textarea, select, [contenteditable], [role="button"], [role="slider"], [role="img"], p, h2, h3, h4, dt, dd, li, figcaption, span';

function corner(event) {
  if (event.pointerType === 'touch' || !window.matchMedia('(any-pointer: fine)').matches) return 0;
  if (event.target.closest(textOrControl)) return 0;
  const rect = event.currentTarget.getBoundingClientRect();
  if (event.clientY < rect.bottom - cornerPx) return 0;
  if (event.clientX <= rect.left + cornerPx) return -1;
  return event.clientX >= rect.right - cornerPx ? 1 : 0;
}

export default function useBookDrag({ enabled, peel, scrub, go, count, spread }) {
  const hover = useRef(0);
  const gesture = useRef(null);

  function setPeel(side) {
    if (hover.current === side) return;
    hover.current = side;
    animate(peel, side, { duration: bookMotion.hover.duration, ease: bookMotion.bezier });
  }

  function available(side) {
    if (side < 0 && spread <= 0) return 0;
    if (side > 0 && spread >= count - 1) return 0;
    return side;
  }

  function finish(event, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.dragging;
    setPeel(0);
    const velocity = !cancelled && event.timeStamp - drag.time < 100 ? drag.velocity : 0;
    if (drag.moved) go(dragDestination(scrub(), count, drag.spread, velocity, flickSpeed));
  }

  if (!enabled) return {};
  return {
    onPointerDown(event) {
      if (event.button !== 0 || !available(corner(event))) return;
      const { currentTarget, pointerId, clientX, timeStamp } = event;
      gesture.current = {
        id: pointerId, origin: clientX, last: clientX, time: timeStamp, velocity: 0,
        progress: scrub(), width: currentTarget.getBoundingClientRect().width / 2, spread, moved: false,
      };
      event.preventDefault();
      currentTarget.setPointerCapture(pointerId);
      currentTarget.dataset.dragging = 'true';
    },
    onPointerMove(event) {
      const drag = gesture.current;
      if (!drag) {
        setPeel(available(corner(event)));
        return;
      }
      if (drag.id !== event.pointerId) return;
      const delta = event.clientX - drag.origin;
      if (!drag.moved && Math.abs(delta) < 3) return;
      drag.moved = true;
      drag.velocity = (event.clientX - drag.last) / Math.max(1, event.timeStamp - drag.time);
      drag.last = event.clientX;
      drag.time = event.timeStamp;
      setPeel(0);
      scrub(drag.progress - delta / (drag.width * Math.max(1, count - 1)));
    },
    onPointerUp(event) { finish(event); },
    onPointerCancel(event) { finish(event, true); },
    onLostPointerCapture(event) { finish(event, true); },
    onPointerLeave() { if (!gesture.current) setPeel(0); },
  };
}
