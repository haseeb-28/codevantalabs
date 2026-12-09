'use client';

import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';

function subscribe(callback) {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

const getServerSnapshot = () => false;

export const prefersReducedMotion = () => window.matchMedia(query).matches;

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, prefersReducedMotion, getServerSnapshot);
}
