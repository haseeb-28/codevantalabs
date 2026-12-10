'use client';

import { useRef, useSyncExternalStore } from 'react';
import { useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useScrollProgress } from '@/lib/scroll';
import HeroVideo from '@/components/HeroVideo';
import Icon from '@/components/Icon';
import { homepage, projectGroups, projects, services } from '@/lib/content';
import { site } from '@/lib/site';
import { desktopMotionQuery, motionTokens, revealVariants } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';

const readDesktop = () => window.matchMedia(desktopMotionQuery).matches;
const readServerPreference = () => false;

const proofPoints = [
  { label: 'Projects', count: projects.length },
  { label: 'Services', count: services.length },
  { label: 'Disciplines', count: projectGroups.length },
];

function subscribeDesktop(callback) {
  const media = window.matchMedia(desktopMotionQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

export default function HeroSection() {
  const reduce = usePrefersReducedMotion();
  const desktop = useSyncExternalStore(subscribeDesktop, readDesktop, readServerPreference);
  const effects = desktop && !reduce;
  const { hero } = homepage;
  const sceneRef = useRef(null);
  const scrollYProgress = useScrollProgress(sceneRef, 'top top', 'bottom top');
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -motionTokens.heroScrollDistance]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const titleLines = hero.title.split(/(?<=,)\s+/);
  const enter = (index) => ({
    'data-hero-enter': '',
    variants: revealVariants,
    initial: reduce ? false : 'present',
    animate: 'visible',
    custom: { delay: index * motionTokens.stagger },
  });

  return (
    <section id="top" tabIndex={-1} aria-labelledby="hero-title" className="tech-section">
      <div
        ref={sceneRef}
        className="hero-stage relative isolate grid place-items-center overflow-clip"
      >
        <HeroVideo />
        <m.div className="hero-copy relative z-10 mx-auto w-full max-w-5xl px-5 py-12 text-center sm:px-8 md:py-20" style={effects ? { y: contentY, opacity: contentOpacity } : undefined}>
          <h1 id="hero-title" className="feature-title mx-auto mt-5 max-w-[52rem]">
            {titleLines.map((line, index) => (
              <span className="hero-line-mask" key={line}>
                <m.span className="hero-line" {...enter(index)}>{line}{index < titleLines.length - 1 ? ' ' : ''}</m.span>
              </span>
            ))}
          </h1>
          <m.p className="mx-auto mt-6 max-w-xl leading-relaxed text-slate-200 md:text-lg" {...enter(titleLines.length)}>{hero.description}</m.p>
          <div className="hero-actions mx-auto mt-8 grid max-w-xs gap-3 sm:max-w-[27.25rem] sm:grid-cols-2">
            <m.span className="max-sm:w-full" {...enter(titleLines.length + 1)}>
              <a href={hero.portfolioLink.href} className="btn btn-feature btn-bright">{hero.portfolioLink.label}<Icon name="arrowRight" /></a>
            </m.span>
            <m.span className="max-sm:w-full" {...enter(titleLines.length + 2)}>
              <a href={site.quote.href} className="btn btn-feature btn-ghost">{site.quote.label}</a>
            </m.span>
          </div>
          <dl aria-label="CodeVanta Labs at a glance" className="hero-proof mx-auto mt-6 grid max-w-xl grid-cols-3">
            {proofPoints.map(({ label, count }) => (
              <div key={label} className="grid gap-1 px-1 py-3 sm:px-4 sm:py-4">
                <dt className="hero-proof-label text-xs uppercase">{label}</dt>
                <dd className="row-start-1 font-display text-3xl font-bold tabular-nums sm:text-4xl">{count}</dd>
              </div>
            ))}
          </dl>
        </m.div>
      </div>
    </section>
  );
}
