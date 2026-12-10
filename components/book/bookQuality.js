import { useEffect, useSyncExternalStore } from 'react';
import { bookMotion } from '../../lib/bookMotion.js';
import { getTurnState } from './bookMath.js';

const requested = process.env.NEXT_PUBLIC_BOOK_QUALITY;
const curlRequested = process.env.NEXT_PUBLIC_BOOK_CURL === 'true';
const listeners = new Set();
const inked = new Set();
const diagnostics = {};
let sessionLite = false;
let sessionNoCurl = false;
let storedFlagsRead = false;
let turns = 0;
let frames = 0;
let total = 0;
const curlFrames = [];

export function chooseQuality(mode, { saveData, memory, cores, coarse }) {
  if (mode === 'lite' || mode === 'full') return mode;
  return saveData || (memory != null && memory <= 4) || (cores != null && cores <= 4) || coarse
    ? 'lite' : 'full';
}

function readFlags() {
  if (storedFlagsRead) return;
  storedFlagsRead = true;
  try {
    sessionLite = sessionStorage.getItem('book-session-lite') === 'true';
    sessionNoCurl = sessionStorage.getItem('book-session-no-curl') === 'true';
    const saved = JSON.parse(sessionStorage.getItem('book-effects-diagnostics') ?? '{}');
    if (saved.turns?.count && saved.turns.frames) {
      diagnostics.turns = saved.turns;
      turns = saved.turns.count;
      frames = saved.turns.frames;
      total = frames * saved.turns.averageMs;
    }
    if (saved.curl) diagnostics.curl = saved.curl;
    const pages = JSON.parse(sessionStorage.getItem('book-inked-pages') ?? '[]');
    if (Array.isArray(pages)) pages.filter((key) => typeof key === 'string').forEach((key) => inked.add(key));
  } catch {}
}

function save(key, value) {
  try { sessionStorage.setItem(key, value); } catch {}
}

function publish() {
  listeners.forEach((listener) => listener());
}

function snapshot() {
  readFlags();
  if (sessionLite) return 'lite';
  const tier = chooseQuality(requested, {
    saveData: navigator.connection?.saveData,
    memory: navigator.deviceMemory,
    cores: navigator.hardwareConcurrency,
    coarse: window.matchMedia('(pointer: coarse)').matches,
  });
  return tier === 'full' && curlRequested && !sessionNoCurl ? 'curl' : tier;
}

const serverSnapshot = () => 'lite';

function subscribe(listener) {
  listeners.add(listener);
  const pointer = window.matchMedia('(pointer: coarse)');
  pointer.addEventListener('change', listener);
  navigator.connection?.addEventListener?.('change', listener);
  return () => {
    listeners.delete(listener);
    pointer.removeEventListener('change', listener);
    navigator.connection?.removeEventListener?.('change', listener);
  };
}

export const useBookQuality = () => useSyncExternalStore(subscribe, snapshot, serverSnapshot);

export function markPrinted(key) {
  readFlags();
  if (inked.has(key)) return false;
  inked.add(key);
  save('book-inked-pages', JSON.stringify([...inked]));
  return true;
}

function recordTurn(sampleFrames, duration) {
  if (!sampleFrames || turns >= bookMotion.quality.turns) return;
  turns++;
  frames += sampleFrames;
  total += duration;
  const average = total / frames;
  diagnostics.turns = { count: turns, frames, averageMs: average };
  save('book-effects-diagnostics', JSON.stringify(diagnostics));
  if (turns !== bookMotion.quality.turns || average <= bookMotion.quality.maxFrameMs) return;
  sessionLite = true;
  save('book-session-lite', 'true');
  publish();
}

function recordCurlFrame(duration) {
  if (sessionNoCurl) return;
  const { frames, maxFrameMs } = bookMotion.curl;
  curlFrames.push(duration);
  if (curlFrames.length > frames) curlFrames.shift();
  if (curlFrames.length < frames) return;
  const average = curlFrames.reduce((sum, value) => sum + value, 0) / frames;
  if (!diagnostics.curl || average > maxFrameMs) {
    diagnostics.curl = { frames, averageMs: average, disabled: average > maxFrameMs };
    save('book-effects-diagnostics', JSON.stringify(diagnostics));
  }
  if (average <= maxFrameMs) return;
  sessionNoCurl = true;
  save('book-session-no-curl', 'true');
  publish();
}

export function useBookFrameGuard({ progress, count, active, stage, curl }) {
  useEffect(() => {
    if (!active) return;
    let leaf = -1;
    let previous = 0;
    let lastChange = 0;
    let frame = 0;
    let samples = 0;
    let duration = 0;

    function finish() {
      if (leaf < 0) return;
      cancelAnimationFrame(frame);
      recordTurn(samples, duration);
      leaf = -1;
      frame = previous = samples = duration = 0;
    }

    function tick(now) {
      if (leaf < 0 || now - lastChange > bookMotion.quality.idleMs) {
        frame = previous = 0;
        return;
      }
      if (previous) {
        const delta = now - previous;
        samples++;
        duration += delta;
        if (curl && stage.current?.querySelector('[data-curl-active]')) recordCurlFrame(delta);
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    }

    const stop = progress.on('change', (value) => {
      const { index, t } = getTurnState(value, count);
      if (t <= 0 || t >= 1) { finish(); return; }
      lastChange = performance.now();
      if (leaf !== index) {
        finish();
        leaf = index;
      }
      if (!frame) frame = requestAnimationFrame(tick);
    });
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, [active, count, curl, progress, stage]);
}
