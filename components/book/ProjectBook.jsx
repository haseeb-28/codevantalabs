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

  const categories = projectGroups.filter(({ id }) =>
    projects.some(({ groups }) => groups.includes(id)),
  );
  const spreads = previewSpreads.map((spread) => spread.project ? spread : {
    ...spread,
    label: 'More projects',
    left: (
      <article className="book-paper book-special-page">
        <h3 className="book-title">More Projects Inside</h3>
        <ul className="book-stack">
          {categories.map(({ id, label }) => (
            <li key={id}>{label}</li>
          ))}
        </ul>
      </article>
    ),
    right: (
      <div className="book-paper book-special-page book-special-center">
        <button type="button" className="btn btn-primary" onClick={browse} onPointerEnter={prefetch} onFocus={prefetch}>
          Browse all projects
        </button>
      </div>
    ),
  });

  return (
    <>
      <div ref={preview} className="project-book-preview">
        <BookStage spreads={spreads} enhanced={enhanced} hasCover inert={Boolean(session)}
          shellRef={shell} jumpRef={jump} onOpen={onOpen} onBrowse={browse} onPrefetch={prefetch} />
      </div>
      {session && (
        <LibraryBook projects={projects} session={session} source={shell} onOpen={onOpen} soundAvailable={soundAvailable}
          closeRef={libraryCloseRef} onClose={() => { setSession(null); onLibraryChange(false); }} />
      )}
    </>
  );
}
