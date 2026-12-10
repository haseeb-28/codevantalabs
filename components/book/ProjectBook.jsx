'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { projectGroups } from '@/lib/content';
import BookStage from './BookStage';
import { buildSpreads } from './buildSpreads';

const loadLibrary = () => import('./LibraryBook');
const LibraryBook = dynamic(loadLibrary, { ssr: false });
function prefetch() {
  loadLibrary().catch(() => {});
}

export default function ProjectBook({ projects, onOpen, libraryCloseRef, onLibraryChange, enhanced, initialSlug, routeReady, soundAvailable }) {
  const preview = useRef(null);
  const shell = useRef(null);
  const jump = useRef(null);
  const handled = useRef(false);
  const [session, setSession] = useState(null);
  const previewSpreads = useMemo(() => buildSpreads(projects, 'preview'), [projects]);
  const browsable = projects.length - previewSpreads.length + 1;

  useEffect(() => {
    if (!enhanced || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      prefetch();
      observer.disconnect();
    });
    observer.observe(preview.current);
    return () => observer.disconnect();
  }, [enhanced]);

  useEffect(() => {
    if (!routeReady || handled.current || !initialSlug) return;
    const frame = requestAnimationFrame(() => {
      handled.current = true;
      const featured = previewSpreads.findIndex(({ project }) => project?.slug === initialSlug);
      if (enhanced && featured >= 0) {
        jump.current?.(featured, true);
        return;
      }
      setSession({ slug: initialSlug, fadeOnly: true, hash: window.location.hash,
        scrollY: window.scrollY, previewCount: previewSpreads.length });
      onLibraryChange(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [enhanced, initialSlug, onLibraryChange, previewSpreads, routeReady]);

  function browse(event) {
    setSession({
      opener: event.currentTarget,
      origin: shell.current?.getBoundingClientRect(),
      scrollY: window.scrollY,
      hash: window.location.hash,
      previewCount: previewSpreads.length,
    });
    onLibraryChange(true);
  }

  const categories = projectGroups.map(({ id, label }) => ({
    id, label, count: projects.filter(({ groups }) => groups.includes(id)).length,
  }));
  const spreads = previewSpreads.map((spread) => spread.project ? spread : {
    ...spread,
    label: 'More projects',
    left: (
      <article className="book-paper book-special-page">
        <h3 className="book-title">{browsable} more projects inside</h3>
        <dl className="book-stack">
          {categories.filter(({ count }) => count > 0).map(({ id, label, count }) => (
            <div key={id}><dt>{label}</dt><dd>{count}</dd></div>
          ))}
        </dl>
      </article>
    ),
    right: (
      <div className="book-paper book-special-page book-special-center">
        <button type="button" className="btn btn-primary" onClick={browse} onPointerEnter={prefetch} onFocus={prefetch}>
          Browse all {browsable} projects
        </button>
      </div>
    ),
  });

  return (
    <>
      <div ref={preview} className="project-book-preview">
        <BookStage spreads={spreads} enhanced={enhanced} hasCover inert={Boolean(session)}
          shellRef={shell} jumpRef={jump} onOpen={onOpen} onBrowse={browse} browseCount={browsable} onPrefetch={prefetch} />
      </div>
      {session && (
        <LibraryBook projects={projects} session={session} source={shell} onOpen={onOpen} soundAvailable={soundAvailable}
          closeRef={libraryCloseRef} onClose={() => { setSession(null); onLibraryChange(false); }} />
      )}
    </>
  );
}
