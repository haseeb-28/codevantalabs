'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useMotionValue } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

let lenis;

export function connectSmoothScroll(instance) {
  lenis = instance;
  const tick = (seconds) => instance.raf(seconds * 1000);
  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    instance.destroy();
    lenis = undefined;
  };
}

export function scrollToTop(reduce) {
  if (lenis && !reduce) {
    lenis.scrollTo(0);
    return;
  }
  window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
}

export function useScrollProgress(target, start, end) {
  const progress = useMotionValue(0);
  const pathname = usePathname();

  useEffect(() => {
    const element = target?.current ?? (target ? null : document.documentElement);
    if (!element) return;

    gsap.registerPlugin(ScrollTrigger);
    const update = ({ progress: value }) => progress.set(value);
    const trigger = ScrollTrigger.create({
      trigger: element,
      start,
      end,
      onUpdate: update,
      onRefresh: update,
    });
    update(trigger);

    return () => trigger.kill();
  }, [target, start, end, progress, pathname]);

  return progress;
}
