import { getSpreadStop, TURN_FRACTION } from './bookMath.js';

export const projectHash = (slug) => `#project-${slug}`;

export function slugFromHash(hash) {
  return /^#project-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(hash)?.[1] ?? null;
}

export function replaceBookHash(hash) {
  const { pathname, search } = window.location;
  if (window.location.hash !== hash) window.history.replaceState(window.history.state, '', `${pathname}${search}${hash}`);
}

export function matchesProject(project, query, groups) {
  const text = [project.title, project.summary, project.description, ...(project.built ?? []), ...(project.stack ?? []), project.category,
    ...groups.filter(({ id }) => project.groups.includes(id)).map(({ label }) => label)]
    .join(' ').toLowerCase();
  return text.includes(query.trim().toLowerCase());
}

export function progressForSlider(value, count) {
  const index = Math.floor(value);
  const start = getSpreadStop(index, count);
  const end = getSpreadStop(index + 1, count);
  return start + (end - start) * (value - index);
}

export function nearestRest(progress, count) {
  const position = Math.max(0, Math.min(1, progress)) * Math.max(0, count - 1);
  const index = Math.floor(position);
  return position - index >= TURN_FRACTION / 2 ? index + 1 : index;
}

export function dragDestination(progress, count, startIndex, velocity, flickSpeed) {
  const nearest = nearestRest(progress, count);
  if (Math.abs(velocity) <= flickSpeed) return nearest;
  const destination = velocity < 0 ? Math.max(nearest, startIndex + 1) : Math.min(nearest, startIndex - 1);
  return Math.max(0, Math.min(count - 1, destination));
}
