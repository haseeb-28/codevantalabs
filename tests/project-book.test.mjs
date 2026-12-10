import assert from 'node:assert/strict';
import test from 'node:test';
import { getLeafTurn, getReadableSpread, getSnapDestination, getSpread, getSpreadStop, TURN_FRACTION } from '../components/book/bookMath.js';
import { bookMotion, leafPoses } from '../lib/bookMotion.js';
import { projectGroups, projects, techKinds } from '../lib/content.js';
import { buildSpreads } from '../components/book/buildSpreads.js';
import { chooseQuality } from '../components/book/bookQuality.js';
import { dragDestination, matchesProject, nearestRest, progressForSlider, projectHash, slugFromHash } from '../components/book/libraryNavigation.js';

test('auto quality uses lite for each constrained signal and respects explicit overrides', () => {
  for (const signals of [{ saveData: true }, { memory: 4 }, { cores: 4 }, { coarse: true }]) {
    assert.equal(chooseQuality('auto', signals), 'lite');
    assert.equal(chooseQuality('full', signals), 'full');
  }
  assert.equal(chooseQuality(undefined, { memory: 8, cores: 8 }), 'full');
  assert.equal(chooseQuality('lite', { memory: 16, cores: 16 }), 'lite');
});
test('book links round trip and search includes category, technology and key points', () => {
  const project = projects[0];
  assert.equal(slugFromHash(projectHash(project.slug)), project.slug);
  assert.equal(slugFromHash('#contact'), null);
  assert.equal(matchesProject(project, 'SOFTWARE & SAAS', projectGroups), true);
  assert.equal(matchesProject(project, 'postgresql', projectGroups), true);
  assert.equal(matchesProject(project, project.built[0].toUpperCase(), projectGroups), true);
  assert.equal(matchesProject(project, 'no-such-project-technology', projectGroups), false);
});

test('scrubber and page drags settle at the nearest pause unless a flick advances a page', () => {
  const pages = buildSpreads(projects, 'library').length;
  assert.equal(progressForSlider(0, pages), 0);
  assert.equal(progressForSlider(5, pages), getSpreadStop(5, pages));
  assert.equal(nearestRest(progressForSlider(5, pages), pages), 5);
  assert.equal(dragDestination(progressForSlider(5, pages), pages, 5, -0.7, 0.5), 6);
  assert.equal(dragDestination(progressForSlider(5, pages), pages, 5, 0.7, 0.5), 4);
  assert.equal(dragDestination(progressForSlider(5, pages), pages, 5, 0.4, 0.5), 5);
});

test('the preview caps featured work and the library contains each visible project once', () => {
  const preview = buildSpreads(projects, 'preview');
  const library = buildSpreads(projects, 'library');
  assert.equal(preview.filter(({ project }) => project).length, 5);
  assert.equal(preview.at(-1).id, 'preview-end');
  assert.equal(library[0].id, 'contents');
  assert.deepEqual(library.slice(-2).map(({ id }) => id), ['index', 'start']);
  const slugs = library.flatMap(({ project }) => project ? [project.slug] : []);
  assert.equal(slugs.length, projects.length);
  assert.equal(new Set(slugs).size, projects.length);
  assert.deepEqual(library.slice(2, 7).map(({ id }) => id), preview.slice(0, 5).map(({ id }) => id));
  assert.deepEqual(library.filter(({ chapter }) => chapter).map(({ chapter }) => chapter), [
    { numeral: 'I', title: 'Projects', count: 6 },
  ]);
  assert.ok(library.slice(2, -2).every(({ project }) => project));
  const unflagged = projects.map((project) => ({ ...project, featured: false }));
  assert.deepEqual(buildSpreads(unflagged, 'preview').slice(0, 5).map(({ id }) => id), preview.slice(0, 5).map(({ id }) => id));
});

test('the featured projects are the first six published products or clients and each stack is classified', () => {
  const featured = projects.filter(({ featured }) => featured);
  const eligible = projects.filter(({ kind }) => kind === 'product' || kind === 'client');
  assert.equal(featured.length, 6);
  assert.deepEqual(featured, eligible.slice(0, 6));
  for (const { stack } of featured) {
    assert.ok(stack.every((technology) => Object.hasOwn(techKinds, technology)));
  }
});

test('the cover adds one turn without consuming a project spread', () => {
  const projectCount = 6;
  const timelineCount = projectCount + 1;
  assert.equal(getSpread(0, timelineCount) - 1, -1);
  for (let index = -1; index < projectCount; index++) {
    const stop = getSpreadStop(index + 1, timelineCount);
    assert.equal(getSpread(stop, timelineCount) - 1, index);
    assert.equal(getReadableSpread(stop, timelineCount) - 1, index);
  }
  assert.equal(getLeafTurn(1, projectCount, timelineCount), 0);
});

test('a leaf eases through the first 55% of its segment and then rests', () => {
  const count = 6;
  const turns = count - 1;
  for (let leaf = 0; leaf < turns; leaf++) {
    assert.equal(getLeafTurn(leaf / turns, leaf, count), 0);
    assert.ok(Math.abs(getLeafTurn((leaf + TURN_FRACTION / 2) / turns, leaf, count) - 0.5) < 1e-9);
    assert.equal(getLeafTurn((leaf + 0.7) / turns, leaf, count), 1);
    assert.equal(getLeafTurn((leaf + 0.9) / turns, leaf, count), 1);
  }
  assert.equal(getLeafTurn(1, count - 1, count), 0);
});

test('the active spread follows the visible faces in both scroll directions', () => {
  const positions = [0, 0.05, 0.06, 0.24, 0.27, 1];
  assert.deepEqual(positions.map((position) => getSpread(position, 6)), [0, 0, 1, 1, 2, 5]);
  assert.deepEqual(positions.reverse().map((position) => getSpread(position, 6)), [5, 2, 1, 1, 0, 0]);
  assert.equal(getSpread(-1, 6), 0);
  assert.equal(getSpread(2, 6), 5);
});

test('the lift holds, the leaf overshoots, and the turn settles facing the next spread', () => {
  assert.deepEqual(leafPoses.map(({ rotateY }) => rotateY), [0, -5, -5, -100, -184, -180]);
  assert.equal(leafPoses[2].at, bookMotion.liftHoldUntil);
  assert.equal(getReadableSpread(0.06, 6), 0);
  assert.equal(getReadableSpread(0.12, 6), 1);
});

test('fast scroll, reverse and scrollbar jumps choose the nearest complete pause', () => {
  const count = 6;
  assert.deepEqual(getSnapDestination(0.84, count), { progress: 0.8, forward: false });
  const lateTurn = getSnapDestination(0.89, count);
  assert.equal(lateTurn.forward, true);
  assert.ok(Math.abs(lateTurn.progress - 0.91) < 1e-9);
  assert.deepEqual(getSnapDestination(0.04, count), { progress: 0, forward: false });
  assert.equal(getSnapDestination(0.14, count), null);
  assert.equal(getSnapDestination(0.98, count), null);
  assert.equal(getSnapDestination(1.1, count), null);
  assert.equal(getSnapDestination(0.48, 1), null);
});

test('keyboard destinations land on complete spreads for any book length', () => {
  for (const count of [1, 2, 6, 13]) {
    for (let index = 0; index < count; index++) {
      const stop = getSpreadStop(index, count);
      assert.equal(getSpread(stop, count), index);
      assert.equal(getLeafTurn(stop, index, count), 0);
      if (index > 0) assert.equal(getLeafTurn(stop, index - 1, count), 1);
    }
  }
});
