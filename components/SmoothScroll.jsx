'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { connectSmoothScroll } from '@/lib/scroll';

export default function SmoothScroll() {
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let disconnect;

    const sync = () => {
      disconnect?.();
      disconnect = undefined;
      if (!desktop.matches) return;

      disconnect = connectSmoothScroll(new Lenis({
        stopInertiaOnNavigate: true,
        prevent: (node) => node instanceof Element && node.matches('dialog, #mobile-menu'),
      }));
    };

    sync();
    desktop.addEventListener('change', sync);
    return () => {
      desktop.removeEventListener('change', sync);
      disconnect?.();
    };
  }, []);

  return null;
}
