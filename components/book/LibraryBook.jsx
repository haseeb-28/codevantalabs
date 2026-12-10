'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { projectGroups } from '@/lib/content';
import { bookMotion } from '@/lib/bookMotion';
import { trapDialogTab } from '@/lib/dialog-focus';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import BookStage from './BookStage';
import LibraryPageTools, { useBookBookmarks } from './LibraryPageTools';
import LibraryScrubber from './LibraryScrubber';
import { buildSpreads } from './buildSpreads';
import { folio } from './bookMath';
import { matchesProject, projectHash, replaceBookHash } from './libraryNavigation';
import { useBookQuality } from './bookQuality';
import { useBookSound } from './useBookSound';

const timing = bookMotion.library;
const easing = `cubic-bezier(${timing.ease.join(',')})`;
const pageNumber = (index) => folio(index * 2 + 2);
const navigationKeys = { ArrowLeft: -1, ArrowRight: 1, PageUp: -1, PageDown: 1 };
const nativeControl = 'input, textarea, select, button, a[href], [contenteditable], [role="slider"]';
const bookSurface = '.book-motion-shell, .book-controls, .library-toolbar, .library-tabs, .library-shortcuts, .library-scrubber';

function isBackdrop(event) {
  const panel = event.currentTarget;
  const scroll = panel.querySelector('.library-scroll');
  if (event.target.closest(bookSurface)) return false;
  // Leave the native scrollbar gutter available for dragging.
  if (event.target === scroll && event.clientX >= scroll.getBoundingClientRect().left + scroll.clientWidth) return false;
  return true;
}

function Paper({ title, children, className = '' }) {
  return (
    <article className={`book-paper book-special-page ${className}`}>
      <h3 className="book-title">{title}</h3>
      {children}
    </article>
  );
}

function flip(from, to) {
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
}

function inView(rect) {
  return rect?.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth &&
    rect.bottom > 0 && rect.top < window.innerHeight;
}

function riffle(root) {
  return [...root.querySelectorAll('.library-riffle span')].map((leaf, index) => leaf.animate([
    { transform: 'rotateY(0deg)', opacity: 0 },
    { transform: `rotateY(${timing.riffleAngle}deg)`, opacity: 0.65 },
    { transform: 'rotateY(0deg)', opacity: 0 },
  ], { duration: timing.duration * 500, delay: index * timing.riffleStagger * 1000, easing }));
}

export default function LibraryBook({ projects, session, source, onOpen, onClose, closeRef, soundAvailable }) {
  const dialog = useRef(null);
  const scroller = useRef(null);
  const closeButton = useRef(null);
  const shell = useRef(null);
  const jump = useRef(null);
  const scrub = useRef(null);
  const search = useRef(null);
  const closing = useRef(false);
  const backdropPress = useRef(false);
  const entryAnimations = useRef([]);
  const riffles = useRef([]);
  const reduce = usePrefersReducedMotion();
  const enhanced = !reduce && window.matchMedia('(min-width: 1024px)').matches && CSS.supports('transform-style', 'preserve-3d');
  const quality = useBookQuality();
  const full = enhanced && quality !== 'lite';
  const sound = useBookSound(soundAvailable);
  const spreads = buildSpreads(projects, 'library');
  const indexed = spreads.flatMap(({ project }, index) => project ? [{ project, index }] : []);
  const initialIndex = Math.max(0, spreads.findIndex(({ project }) => project && project.slug === session.slug));
  const animateEntry = useRef(enhanced && !session.fadeOnly);
  const [current, setCurrent] = useState(initialIndex);
  const [query, setQuery] = useState('');
  const [shortcuts, setShortcuts] = useState(false);
  const { bookmarks, toggle } = useBookBookmarks();
  const active = spreads[current]?.project;
  const searching = Boolean(query.trim());
  const matches = indexed.filter(({ project }) => matchesProject(project, query, projectGroups));
  const matchIndices = new Set(matches.map(({ index }) => index));
  const stackRatio = session.previewCount / spreads.length;

  async function close(afterClose) {
    const modal = dialog.current;
    if (!modal?.open || closing.current) return;
    closing.current = true;
    riffles.current.forEach((animation) => animation.cancel());
    const duringEntry = shell.current.getBoundingClientRect();
    entryAnimations.current.forEach((animation) => animation.cancel());
    const from = shell.current.getBoundingClientRect();
    const target = source.current?.getBoundingClientRect();
    const canFlip = enhanced && !session.fadeOnly && inView(target) && from.width > 0;
    const options = { duration: (canFlip ? timing.duration : timing.fade) * 1000, easing, fill: 'both' };
    const animations = [modal.animate([{ opacity: 1 }, { opacity: 0 }], options)];
    modal.classList.remove('library-visible');
    if (canFlip) animations.push(shell.current.animate([{ transform: flip(duringEntry, from) }, { transform: flip(target, from) }], options));
    await Promise.allSettled(animations.map(({ finished }) => finished));
    modal.close();
    replaceBookHash(session.hash ?? '');
    // Commit the preview's inert removal before returning keyboard focus.
    flushSync(onClose);
    window.scrollTo({ top: session.scrollY, behavior: 'instant' });
    const opener = session.opener?.getClientRects().length ? session.opener : document.getElementById('projects');
    opener?.focus({ preventScroll: true });
    afterClose?.();
  }

  useEffect(() => {
    closeRef.current = close;
    return () => { closeRef.current = null; };
  });

  useEffect(() => {
    if (reduce) entryAnimations.current.forEach((animation) => animation.cancel());
  }, [reduce]);

  useEffect(() => {
    if (!full) riffles.current.forEach((animation) => animation.cancel());
  }, [full]);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      if (!closing.current) replaceBookHash(projectHash(active.slug));
    }, 300);
    return () => clearTimeout(timer);
  }, [active]);

  useEffect(() => {
    if (enhanced || !window.IntersectionObserver) return;
    const root = scroller.current;
    let observer;
    const frame = requestAnimationFrame(() => {
      const height = root.clientHeight;
      observer = new IntersectionObserver((observations) => {
        const visible = observations.find(({ isIntersecting }) => isIntersecting);
        if (visible) setCurrent(Number(visible.target.dataset.bookPage));
      }, { root, rootMargin: `-${height * 0.08}px 0px -${height * 0.68}px 0px` });
      root.querySelectorAll('[data-book-page]').forEach((page) => observer.observe(page));
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [enhanced]);

  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    closeButton.current.focus({ preventScroll: true });
    const moving = animateEntry.current;
    const options = { duration: (moving ? timing.duration : timing.fade) * 1000, easing, fill: 'both' };
    const frame = requestAnimationFrame(() => {
      if (initialIndex > 0) {
        jump.current?.(initialIndex, true);
        setCurrent(initialIndex);
      }
      modal.classList.add('library-visible');
      const stage = shell.current;
      const target = stage.getBoundingClientRect();
      const animations = [modal.animate([{ opacity: 0 }, { opacity: 1 }], options)];
      if (moving && inView(session.origin)) {
        animations.push(stage.animate([{ transform: flip(session.origin, target) }, { transform: 'none' }], options));
        for (const edge of modal.querySelectorAll('.book-edge')) {
          animations.push(edge.animate([{ scale: `1 ${stackRatio}` }, { scale: '1 1' }], options));
        }
        riffles.current = riffle(modal);
        animations.push(...riffles.current);
      }
      entryAnimations.current = animations;
      Promise.allSettled(animations.map(({ finished }) => finished)).then(() => {
        if (closing.current || !modal.open) return;
        animations.forEach((animation) => animation.cancel());
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      entryAnimations.current.forEach((animation) => animation.cancel());
      riffles.current.forEach((animation) => animation.cancel());
      if (modal.open) modal.close();
    };
  }, [initialIndex, session, stackRatio]);

  const go = (index, focusStage = true) => {
    const target = Math.max(0, Math.min(spreads.length - 1, index));
    if (focusStage) modalFocus();
    if (full && Math.abs(target - current) >= timing.riffleJumpSpreads) {
      riffles.current.forEach((animation) => animation.cancel());
      riffles.current = riffle(dialog.current);
    }
    jump.current?.(target);
    if (!enhanced) setCurrent(target);
  };

  function modalFocus() {
    dialog.current.querySelector('.book-stage')?.focus({ preventScroll: true });
  }

  function onKeyDown(event) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === 'Tab') { trapDialogTab(event); return; }
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      setQuery('');
      return;
    }
    if (event.target === search.current && event.key === 'Enter') {
      event.preventDefault();
      const match = event.shiftKey ? matches.findLast(({ index }) => index < current) ?? matches.at(-1) : matches[0];
      if (match) go(match.index, false);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest(nativeControl)) return;
    const offset = navigationKeys[event.key];
    if (offset || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      go(offset ? current + offset : event.key === 'Home' ? 0 : spreads.length - 1);
    } else if (event.key === '/') {
      event.preventDefault();
      search.current.focus();
    } else if (event.key === '?') {
      event.preventDefault();
      setShortcuts((open) => !open);
    }
  }

  const toc = (title, entries) => (
    <>
      <h4>{title}{searching && ` (${entries.filter(({ index }) => matchIndices.has(index)).length})`}</h4>
      <ul>
        {entries.map(({ project, index }) => (
          <li key={project.slug}>
            <button type="button" className="library-row" data-dimmed={searching && !matchIndices.has(index) || undefined}
              onClick={() => go(index)}>
              <span>{project.title}{bookmarks.includes(project.slug) && (
                <> <span aria-hidden="true">◆</span><span className="sr-only">, bookmarked</span></>
              )}</span><span>{pageNumber(index)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );

  const technologies = new Map();
  for (const { project, index } of indexed) {
    for (const technology of project.stack) {
      if (!technologies.has(technology)) technologies.set(technology, []);
      technologies.get(technology).push(index);
    }
  }

  const pages = spreads.map((spread) => {
    if (spread.project) return spread;
    if (spread.chapter) {
      const { numeral, title, count } = spread.chapter;
      const copy = numeral === 'I'
        ? 'Products we have shipped, work for clients, and concept builds that show what each of our practices can deliver.'
        : 'This is a concept build: a sample of the kind of system we design in this area, not a delivered client project.';
      return {
        ...spread, label: `${numeral}. ${title}`,
        left: <div className="book-paper book-chapter-mark" aria-hidden="true">
          <hr /><Image src="/logo-emblem.webp" alt="" width={111} height={92} loading="lazy" />
        </div>,
        right: <div className="book-paper book-chapter-title">
          <span className="book-chapter-numeral" aria-hidden="true">{numeral}</span>
          <h3 className="book-title">{title}</h3>
          <p>{count} {count === 1 ? 'project' : 'projects'}</p>
          <p>{copy}</p>
        </div>,
      };
    }
    if (spread.id === 'contents') return {
      ...spread, label: 'Contents',
      left: <Paper title="Selected Work"><p>Products we have shipped, work for clients, and concept builds that show what each of our practices can deliver.</p></Paper>,
      right: <Paper title="Contents">
        {toc('Shipped work', indexed.filter(({ project }) => project.kind !== 'concept'))}
        {toc('Concept builds', indexed.filter(({ project }) => project.kind === 'concept'))}
      </Paper>,
    };
    if (spread.id === 'index') {
      const sorted = [...technologies].sort(([left], [right]) => left.localeCompare(right));
      const split = Math.ceil(sorted.length / 2);
      const list = (items) => <dl className="library-index">{items.map(([name, pages]) => (
        <div key={name}><dt>{name}</dt><dd>{pages.map((page) => (
          <button key={page} type="button" aria-label={`Go to page ${pageNumber(page)} for ${name}`} onClick={() => go(page)}>{pageNumber(page)}</button>
        ))}</dd></div>
      ))}</dl>;
      return { ...spread, label: 'Index', left: <Paper title="Index">{list(sorted.slice(0, split))}</Paper>,
        right: <Paper title="Index, continued">{list(sorted.slice(split))}</Paper> };
    }
    if (spread.id === 'start') return {
      ...spread, label: 'Start a project',
      left: <Paper title="Start a project" />,
      right: <Paper title="Contact" className="book-special-center"><a href="#contact" className="btn btn-primary"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          close(() => { window.location.hash = '#contact'; });
        }}>Start a project</a></Paper>,
    };
    return spread;
  });
  const descriptions = pages.map(({ project, label }, index) => project
    ? `Project ${indexed.findIndex((entry) => entry.index === index) + 1} of ${indexed.length}: ${project.title}`
    : label);

  return createPortal(
    <dialog ref={dialog} className="library-dialog" role="dialog" aria-modal="true" aria-label="All projects"
      onKeyDown={onKeyDown}
      onPointerDownCapture={(event) => { backdropPress.current = event.button === 0 && isBackdrop(event); }}
      onPointerCancel={() => { backdropPress.current = false; }}
      onClick={(event) => {
        const dismiss = backdropPress.current && isBackdrop(event);
        backdropPress.current = false;
        if (dismiss) close();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (query) setQuery('');
        else close();
      }}>
      <div className="library-toolbar">
        <div className="library-search">
          <label>
            <span className="sr-only">Search the book</span>
            <input ref={search} type="search" placeholder="Search the book" value={query}
              onChange={(event) => setQuery(event.target.value)} />
          </label>
          <span role="status">{searching && `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}</span>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(0)}>Contents</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(spreads.length - 2)}>Index</button>
        <button type="button" className="btn btn-ghost btn-sm" aria-expanded={shortcuts} aria-controls="library-shortcuts"
          onClick={() => setShortcuts((open) => !open)}>Shortcuts</button>
        {soundAvailable && (
          <button type="button" className="btn btn-ghost btn-sm" aria-pressed={sound.enabled} onClick={sound.toggle}>Sound</button>
        )}
        <button ref={closeButton} type="button" className="btn btn-ghost btn-sm" onClick={() => close()}>Close book</button>
      </div>
      <span className="sr-only" role="status">{shortcuts && 'Keyboard shortcuts shown.'}</span>
      <aside id="library-shortcuts" hidden={!shortcuts} className="library-shortcuts" aria-label="Keyboard shortcuts">
          <p><kbd>←</kbd> <kbd>→</kbd> or <kbd>Page Up</kbd> <kbd>Page Down</kbd> Turn a spread</p>
          <p><kbd>Home</kbd> <kbd>End</kbd> First or last spread</p>
          <p><kbd>/</kbd> Search <kbd>?</kbd> Shortcuts <kbd>Esc</kbd> Clear search or close</p>
      </aside>
      <nav className="library-tabs" aria-label="Project categories">
        {projectGroups.map(({ id, label }) => {
          const matching = indexed.filter(({ project }) => project.groups.includes(id));
          const results = matching.filter(({ index }) => matchIndices.has(index));
          const target = (searching ? results[0] : null) ?? matching[0];
          return matching.length > 0 && (
            <button type="button" key={id} className="chip" aria-current={active?.groups[0] === id ? 'page' : undefined}
              data-dimmed={searching && results.length === 0 || undefined} aria-describedby={`library-category-${id}`}
              onClick={() => go(target.index)}>{label} <span>{searching ? `${results.length}/${matching.length}` : matching.length}</span>
              <span className="library-tooltip" id={`library-category-${id}`} role="tooltip">
                {target.project.title} · Page {pageNumber(target.index)}
              </span>
            </button>
          );
        })}
      </nav>
      <div ref={scroller} className="library-scroll" data-lenis-prevent>
        <BookStage spreads={pages} enhanced={enhanced} container={scroller} shellRef={shell} onOpen={onOpen}
          jumpRef={jump} scrubRef={scrub} onSpread={setCurrent} onLand={sound.play}
          renderPageTools={(project) => <LibraryPageTools project={project} bookmarked={bookmarks.includes(project.slug)} toggle={toggle} />}
          overlay={full && (
            <div className="library-riffle" aria-hidden="true">
              {indexed.slice(0, timing.riffleLimit).map(({ project }) => <span key={project.slug} />)}
            </div>
          )} />
      </div>
      <LibraryScrubber pages={pages} current={current} descriptions={descriptions} go={go} scrubRef={scrub} />
    </dialog>,
    document.body,
  );
}
