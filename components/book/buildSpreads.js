import { FEATURED_LIMIT } from '../../lib/bookMotion.js';

export function buildSpreads(projects, mode) {
  const visible = projects.filter((project) => !project.draft && !project.hidden);
  const shipped = visible.filter(({ kind }) => kind === 'product' || kind === 'client');
  const flagged = shipped.filter(({ featured }) => featured);
  const featured = (flagged.length ? flagged : shipped).slice(0, FEATURED_LIMIT);
  const projectSpread = (project) => ({ id: project.slug, project });
  if (mode === 'preview') return [...featured.map(projectSpread), { id: 'preview-end' }];
  return [
    { id: 'contents' },
    { id: 'chapter-shipped', chapter: { numeral: 'I', title: 'Shipped work', count: shipped.length } },
    ...featured.map(projectSpread),
    ...shipped.filter((project) => !featured.includes(project)).map(projectSpread),
    { id: 'chapter-concepts', chapter: { numeral: 'II', title: 'Concept builds', count: visible.length - shipped.length } },
    ...visible.filter((project) => !shipped.includes(project)).map(projectSpread),
    { id: 'index' },
    { id: 'start' },
  ];
}
