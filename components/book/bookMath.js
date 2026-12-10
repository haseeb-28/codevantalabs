import { cubicBezier, interpolate } from 'motion';
import { bookMotion, leafPoses, leafPoseStops } from '../../lib/bookMotion.js';

export const TURN_FRACTION = bookMotion.turnFraction;

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = cubicBezier(...bookMotion.bezier);
const angleAt = interpolate(leafPoseStops, leafPoses.map(({ rotateY }) => rotateY));

export const rigidLeafAngle = (turn) => Math.max(-180, angleAt(turn));

export function getLeafProgress(progress, index, count) {
  if (index < 0 || index >= count - 1) return 0;
  return clamp((clamp(progress) * (count - 1) - index) / TURN_FRACTION);
}

export function getLeafTurn(progress, index, count) {
  return ease(getLeafProgress(progress, index, count));
}

export function getTurnState(progress, count) {
  const turns = Math.max(0, count - 1);
  const position = clamp(progress) * turns;
  const index = Math.floor(position);
  return { index, t: getLeafTurn(progress, index, count) };
}

export function getSpread(progress, count) {
  const { index, t } = getTurnState(progress, count);
  return angleAt(t) <= -90 ? index + 1 : index;
}

export function getReadableSpread(progress, count) {
  const { index, t } = getTurnState(progress, count);
  return t === 1 ? index + 1 : index;
}

export function getSnapDestination(progress, count) {
  const turns = count - 1;
  if (turns <= 0 || progress <= 0 || progress >= 1) return null;
  const position = progress * turns;
  const index = Math.floor(position);
  const fraction = position - index;
  if (fraction === 0 || fraction >= TURN_FRACTION) return null;
  const forward = fraction >= TURN_FRACTION / 2;
  return { progress: (index + (forward ? TURN_FRACTION : 0)) / turns, forward };
}

export function getSpreadStop(index, count) {
  const turns = count - 1;
  if (turns <= 0 || index <= 0) return 0;
  const restMidpoint = (1 + TURN_FRACTION) / 2;
  return (Math.min(turns, index) - 1 + restMidpoint) / turns;
}

export const folio = (number) => String(number).padStart(2, '0');
