import { useCallback, useEffect, useRef, useState } from 'react';
import { bookMotion } from '@/lib/bookMotion';

const key = 'codevanta-book-sound';

export function useBookSound(available) {
  const gesture = useRef(false);
  const audio = useRef(null);
  const [enabled, setEnabled] = useState(() => {
    try { return available && localStorage.getItem(key) === 'true'; }
    catch { return false; }
  });

  useEffect(() => {
    if (!available) return;
    const events = new AbortController();
    const arm = (event) => {
      if (!event.isTrusted) return;
      gesture.current = true;
      events.abort();
    };
    window.addEventListener('pointerdown', arm, { capture: true, signal: events.signal });
    window.addEventListener('keydown', arm, { capture: true, signal: events.signal });
    return () => { events.abort(); audio.current?.pause(); };
  }, [available]);

  const play = useCallback(() => {
    if (!available || !enabled || !gesture.current) return;
    if (!audio.current) audio.current = new Audio(bookMotion.sound.path);
    audio.current.volume = bookMotion.sound.volume;
    audio.current.currentTime = 0;
    audio.current.play().catch(() => {});
  }, [available, enabled]);

  function toggle() {
    const next = !enabled;
    gesture.current = true;
    if (!next) audio.current?.pause();
    setEnabled(next);
    try { localStorage.setItem(key, String(next)); } catch {}
  }

  return { enabled, toggle, play };
}
