import { useSyncExternalStore } from 'react';

const query = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';
const snapshot = () => window.matchMedia(query).matches && CSS.supports('transform-style', 'preserve-3d') ? 'book' : 'grid';
const serverSnapshot = () => 'server';

function subscribe(callback) {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

export function useBookSurface() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
