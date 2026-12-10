'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, LayoutGroup, motion, useInView, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { useScrollProgress } from '@/lib/scroll';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import ProjectPreview from './ProjectPreview';
import ProjectBook from './book/ProjectBook';
import { trapDialogTab } from '@/lib/dialog-focus';
import { useBookSurface } from './book/useBookSurface';
import { slugFromHash } from './book/libraryNavigation';
import TiltCard from './TiltCard';
import { projectGroups, projects } from '@/lib/content';
import { desktopMotionQuery, motionTokens, settle } from '@/lib/motion';

// Number of grid cards shown before "Show all".
const INITIAL_COUNT = 3;
const desktopSnapshot = () => window.matchMedia(desktopMotionQuery).matches;
const serverSnapshot = () => false;

function subscribeMedia(query, callback) {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

const subscribeDesktop = (callback) => subscribeMedia(desktopMotionQuery, callback);

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function LiveLink({ href, title }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white">
      Live site
      <Icon name="external" className="h-4 w-4" />
      <span className="sr-only"> for {title} (opens in a new tab)</span>
    </a>
  );
}

function Badges({ project }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {project.flagship ? <span className="badge badge-flagship">Flagship</span> : null}
      {project.kind === 'client' ? <span className="badge badge-flagship">Client project</span> : null}
      {project.kind === 'concept' ? <span className="badge badge-concept">Concept</span> : null}
      <span className="badge">{project.category}</span>
    </div>
  );
}

// Tech pills double as a filter: pressing one shows every project built with it.
function StackPills({ project, tech, onTech, onHighlight }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label={`${project.title} stack`}>
      {project.stack.map((t) => (
        <li key={t}>
          <button
            type="button"
            className="tag project-tag"
            aria-pressed={tech === t}
            onClick={() => onTech(t)}
            onPointerEnter={(event) => {
              if (onHighlight && event.pointerType === 'mouse' && window.matchMedia(desktopMotionQuery).matches) onHighlight(t);
            }}
            onPointerLeave={() => onHighlight?.(null)}
          >
            {t}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Facts({ facts, className = '' }) {
  if (!facts?.length) return null;
  return (
    <dl className={`grid grid-cols-2 gap-3 ${className}`}>
      {facts.map((f) => (
        <div key={f.label} className="well rounded-2xl px-4 py-3">
          <dt className="text-xs text-slate-300">{f.label}</dt>
          <dd className="mt-0.5 font-display text-xl font-semibold text-cyan-200">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function BuiltList({ items, className = '' }) {
  if (!items?.length) return null;
  return (
    <ul className={`space-y-3 text-[0.95rem] leading-relaxed text-slate-200 ${className}`}>
      {items.map((b) => (
        <li key={b} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 flex-none rotate-45 bg-linear-to-br from-electric to-royal" />
          {b}
        </li>
      ))}
    </ul>
  );
}

function CaseStudyButton({ project, onOpen }) {
  return (
    <button type="button" className="link-arrow" aria-haspopup="dialog" onClick={(event) => onOpen(project.id, event.currentTarget)}>
      View Case Study
      <Icon name="arrowRight" className="h-4 w-4" />
      <span className="sr-only">: {project.title}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

function PreviewMotion({ target, y }) {
  const scrollYProgress = useScrollProgress(target, 'top bottom', 'bottom top');
  const offset = useTransform(scrollYProgress, [0, 1], [-motionTokens.projectParallax / 2, motionTokens.projectParallax / 2]);
  useMotionValueEvent(offset, 'change', (value) => y.set(value));
  return null;
}

function ProjectCard({ project: p, index, tech, highlighted, parallax, onHighlight, onTech, onOpen, ref }) {
  const reduce = usePrefersReducedMotion();
  const previewRef = useRef(null);
  const nearViewport = useInView(previewRef, { margin: '120px' });
  const previewY = useMotionValue(0);
  const previewRight = index % 2 === 0;
  const card = (
    <article aria-labelledby={`project-${p.id}`} className="project-card glass-dark glass-hover group relative overflow-clip rounded-[28px]" data-highlighted={highlighted || undefined}>
      {p.flagship && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-linear-to-r from-electric to-royal" />}
      <div className="grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
        <div className={`order-2 min-w-0 lg:col-span-5 ${previewRight ? 'lg:order-1' : ''}`}>
          <Badges project={p} />
          <h3 id={`project-${p.id}`} className="mt-5 font-display text-[clamp(2.2rem,4vw,3.2rem)] font-semibold leading-[1] tracking-[-0.01em]">
            {p.title}
          </h3>
          <p className="mt-4 max-w-[52ch] text-[1.05rem] leading-relaxed text-slate-300">{p.summary}</p>
          <BuiltList items={p.built?.slice(0, 2)} className="mt-5" />
          <div className="mt-7">
            <StackPills project={p} tech={tech} onTech={onTech} onHighlight={onHighlight} />
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <CaseStudyButton project={p} onOpen={onOpen} />
            <LiveLink href={p.liveUrl} title={p.title} />
          </div>
        </div>
        <div ref={previewRef} className={`order-1 min-w-0 lg:col-span-7 ${previewRight ? 'lg:order-2' : ''}`}>
          {parallax && nearViewport && <PreviewMotion target={previewRef} y={previewY} />}
          <motion.div className="project-parallax" style={parallax ? { y: previewY } : undefined}>
            <TiltCard><ProjectPreview project={p} /></TiltCard>
          </motion.div>
        </div>
      </div>
    </article>
  );

  return (
    <m.div ref={ref} initial={false} layout={reduce ? false : 'position'} transition={{ layout: settle }}
      exit={reduce ? undefined : { opacity: 0, transition: settle }}
    >
      {card}
    </m.div>
  );
}

/* ------------------------------------------------------------------ */
/* Case-study dialog                                                   */
/* ------------------------------------------------------------------ */

// One native <dialog> for all projects: showModal() gives focus trapping,
// Escape to close and focus return for free.
function CaseStudyDialog({ project, onClose, onContact }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (project && dialog && !dialog.open) dialog.showModal();
  }, [project]);

  const close = (afterClose) => {
    const dialog = ref.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    const finish = () => {
      dialog.close();
      delete dialog.dataset.closing;
      afterClose?.();
    };
    dialog.dataset.closing = 'true';
    if (window.getComputedStyle(dialog).animationName !== 'dialog-out') {
      finish();
      return;
    }
    const animation = dialog.getAnimations().find(({ animationName }) => animationName === 'dialog-out');
    if (animation) animation.finished.then(finish, finish);
    else window.setTimeout(finish, motionTokens.feedbackDuration * 1000);
  };

  return (
    <dialog
      ref={ref}
      className="tech-section case-dialog"
      aria-labelledby="case-title"
      onClose={onClose}
      onKeyDownCapture={(event) => {
        if (event.key === 'Tab') { trapDialogTab(event); return; }
        if (event.key !== 'Escape') return;
        event.preventDefault();
        close();
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        // A click on the dialog element itself is a click on the backdrop.
        if (e.target === e.currentTarget) close();
      }}
    >
      {project ? (
        <div className="p-5 sm:p-8">
          <div className="flex items-start justify-between gap-3 sm:gap-6">
            <div className="min-w-0">
              <Badges project={project} />
              <h3 id="case-title" className="mt-4 wrap-anywhere font-display text-[clamp(2rem,5vw,2.8rem)] font-semibold leading-[1]">
                {project.title}
              </h3>
              {project.client ? <p className="mt-2 text-sm text-slate-300">Built for {project.client}</p> : null}
            </div>
            <button type="button" onClick={() => close()} className="btn btn-ghost btn-icon flex-none" aria-label="Close case study">
              <Icon name="close" />
            </button>
          </div>

          <div className="mt-6">
            {project.video ? (
              <video src={project.video} poster={project.image || undefined} controls playsInline preload="metadata" className="aspect-video w-full rounded-[18px] bg-navy" />
            ) : (
              <ProjectPreview project={project} flat />
            )}
          </div>

          <div className="mt-8 grid gap-10 md:grid-cols-[1.25fr_1fr]">
            <div>
              <p className="text-[1.05rem] leading-relaxed text-slate-300">{project.summary}</p>
              <h4 className="mt-8 font-display text-lg font-semibold">{project.kind === 'concept' ? 'What it includes' : 'What we built'}</h4>
              <BuiltList items={project.built} className="mt-4" />
            </div>
            <div>
              <Facts facts={project.facts} />
              <h4 className={`font-display text-lg font-semibold ${project.facts?.length ? 'mt-8' : ''}`}>Stack</h4>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
              {project.kind === 'concept' ? (
                <p className="well mt-8 rounded-2xl p-4 text-sm leading-relaxed text-slate-300">
                  This is a concept build: a sample of the kind of system we design in this area, not a delivered client project.
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3 border-t border-white/12 pt-7">
            {project.liveUrl ? (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open live site
                <Icon name="external" className="h-4 w-4" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : null}
            <a href="#contact" onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              close(onContact);
            }} className={`btn ${project.liveUrl ? 'btn-ghost' : 'btn-primary'}`}>
              {project.kind === 'concept' ? 'Build something like this' : 'Discuss a similar project'}
            </a>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

const subscribeToInitialHash = () => () => {};
const readProjectSlug = () => slugFromHash(window.location.hash);
const noProjectSlug = () => null;

function NoScriptProjectGrid() {
  const technologies = [...new Set(projects.flatMap(({ stack }) => stack))].sort((a, b) => a.localeCompare(b));
  const filters = [
    { id: 'all', label: 'All work' },
    ...projectGroups.map(({ id, label }, index) => ({ id: `category-${index}`, label, matches: ({ groups }) => groups.includes(id) })),
    ...technologies.map((name, index) => ({ id: `tech-${index}`, label: name, matches: ({ stack }) => stack.includes(name) })),
  ];
  const rules = filters.filter(({ matches }) => matches).map(({ id }) => (
    `.projects-static-filters:has(#projects-static-${id}:checked) + .projects-static-list > :not([data-filters~="${id}"]) { display: none; }`
  )).join('\n');
  const option = ({ id, label }) => (
    <span key={id}>
      <input id={`projects-static-${id}`} name="projects-static-filter" type="radio"
        defaultChecked={id === 'all'} className="sr-only" />
      <label htmlFor={`projects-static-${id}`} className="chip cursor-pointer">{label}</label>
    </span>
  );

  return (
    <noscript>
      <style>{rules}</style>
      <fieldset className="projects-static-filters mb-8">
        <legend className="mb-3">Filter projects by category or technology</legend>
        <div className="flex flex-wrap gap-2">{filters.slice(0, projectGroups.length + 1).map(option)}</div>
        <details className="mt-4">
          <summary>Filter by technology</summary>
          <div className="mt-3 flex flex-wrap gap-2">{filters.slice(projectGroups.length + 1).map(option)}</div>
        </details>
      </fieldset>
      <div className="projects-static-list grid gap-6">
        {projects.map((project) => (
          <article key={project.id} className="project-card glass-dark rounded-[28px] p-5 sm:p-8"
            data-filters={filters.filter(({ matches }) => matches?.(project)).map(({ id }) => id).join(' ')}>
            <Badges project={project} />
            <h3 className="mt-4 font-display text-3xl font-semibold">{project.title}</h3>
            <p className="mt-4 text-slate-300">{project.summary}</p>
            <BuiltList items={project.built} className="mt-4" />
            <Facts facts={project.facts} className="mt-4" />
            <p className="mt-4 text-slate-300">{project.stack.join(', ')}</p>
            <LiveLink href={project.liveUrl} title={project.title} />
          </article>
        ))}
      </div>
    </noscript>
  );
}

export default function Projects({ bookSoundAvailable = false }) {
  const libraryClose = useRef(null);
  const caseOpener = useRef(null);
  const surface = useBookSurface();
  const initialSlug = useSyncExternalStore(subscribeToInitialHash, readProjectSlug, noProjectSlug);
  const linkedProject = projects.find(({ slug }) => slug === initialSlug);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const reduce = usePrefersReducedMotion();
  const parallax = useSyncExternalStore(subscribeDesktop, desktopSnapshot, serverSnapshot);
  const [hoveredTech, setHoveredTech] = useState(null);
  const [group, setGroup] = useState('all');
  const [tech, setTech] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [openId, setOpenId] = useState(null);

  const counts = useMemo(() => {
    const c = { all: projects.length };
    projects.forEach((p) => p.groups.forEach((g) => (c[g] = (c[g] || 0) + 1)));
    return c;
  }, []);

  const filtered = projects.filter((p) => (group === 'all' || p.groups.includes(group)) && (!tech || p.stack.includes(tech)));
  const filtering = group !== 'all' || Boolean(tech);
  const visible = filtering || showAll ? filtered : filtered.slice(0, INITIAL_COUNT);
  const hiddenCount = filtered.length - visible.length;

  const chooseGroup = (id) => {
    setHoveredTech(null);
    setGroup(id);
    setTech(null);
  };
  const toggleTech = (t) => {
    setHoveredTech(null);
    setTech((cur) => (cur === t ? null : t));
    setGroup('all');
  };
  const openProject = projects.find((p) => p.id === openId) || null;
  const openCase = (id, opener) => {
    caseOpener.current = opener;
    setOpenId(id);
  };
  const closeCase = () => {
    const opener = caseOpener.current;
    caseOpener.current = null;
    setOpenId(null);
    requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
  };
  const showMore = hiddenCount > 0 && (
    <button type="button" onClick={() => setShowAll(true)} className="btn btn-ghost">
      Show all {filtered.length} projects
      <span className="text-slate-300">({hiddenCount} more)</span>
    </button>
  );

  return (
    <section id="projects" tabIndex={-1} aria-labelledby="projects-title" className="tech-section overflow-x-clip py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="projects-title" title="Projects">
          Products we have shipped, work for clients, and concept builds that show what each of our practices can deliver.
        </SectionHeading>

        {(surface !== 'grid' || libraryOpen || linkedProject) && projects.length > 0 && (
          <ProjectBook projects={projects} onOpen={openCase} libraryCloseRef={libraryClose}
            onLibraryChange={setLibraryOpen} enhanced={surface === 'book'} initialSlug={linkedProject?.slug}
            routeReady={surface !== 'server'} soundAvailable={bookSoundAvailable} />
        )}

        {surface !== 'book' && <div className="projects-grid-surface">
        <h2 id="browse-all-projects" tabIndex={-1} className="mb-6 mt-14 font-display text-3xl font-semibold sm:text-4xl">
          Browse all projects
        </h2>
        <div className="projects-interactive-grid">
        <div className="mb-8 flex flex-col gap-3">
          <LayoutGroup id="project-filters">
          <div role="group" aria-label="Filter projects by category" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-1">
            {[{ id: 'all', label: 'All work' }, ...projectGroups].map((g) => (
              <button key={g.id} type="button" className="chip project-chip isolate flex-none" aria-pressed={group === g.id && !tech} onClick={() => chooseGroup(g.id)}>
                {group === g.id && !tech && (
                  <motion.span aria-hidden="true" className="project-chip-indicator" layoutId={reduce ? undefined : 'active-chip'} transition={{ layout: settle }} />
                )}
                <span>{g.label}</span>
                <span className="chip-count">{counts[g.id] || 0}</span>
              </button>
            ))}
          </div>
          </LayoutGroup>
          <p aria-live="polite" className="flex min-h-9 items-center gap-3 text-sm text-slate-300">
            {tech ? (
              <>
                <span>
                  {filtered.length} {filtered.length === 1 ? 'project uses' : 'projects use'} <span className="font-semibold text-cyan-200">{tech}</span>
                </span>
                <button type="button" onClick={() => setTech(null)} className="btn btn-ghost btn-sm">
                  Clear
                </button>
              </>
            ) : (
              'Tip: select a technology on any card to see every project that uses it.'
            )}
          </p>
        </div>

        <div className="relative grid gap-6">
          <AnimatePresence mode="popLayout">
            {visible.map((p, index) => (
              <ProjectCard key={p.id} project={p} index={index} tech={tech} parallax={parallax && !reduce} highlighted={!reduce && p.stack.includes(hoveredTech)}
                onHighlight={setHoveredTech} onTech={toggleTech} onOpen={openCase} />
            ))}
          </AnimatePresence>
        </div>
        {showMore && <div className="project-grid-show-all mt-10 flex justify-center">{showMore}</div>}
        </div>
        <NoScriptProjectGrid />
        </div>}
      </div>

      <span id="past-project-book" className="book-skip-target" tabIndex={-1} />
      <CaseStudyDialog project={openProject} onClose={closeCase} onContact={() => {
        const contact = () => { window.location.hash = '#contact'; };
        if (libraryClose.current) libraryClose.current(contact);
        else contact();
      }} />
    </section>
  );
}
