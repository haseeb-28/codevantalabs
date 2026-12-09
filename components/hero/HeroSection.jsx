'use client';

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useMotionValue, useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useScrollProgress } from '@/lib/scroll';
import HeroCanvas2D from './HeroCanvas2D';
import Icon from '@/components/Icon';
import MagneticButton from '@/components/motion/MagneticButton';
import { hasWebGL } from '@/lib/webgl';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';
import { desktopMotionQuery, motionTokens, revealVariants } from '@/lib/motion';
import { prefersReducedMotion, usePrefersReducedMotion } from '@/lib/motion-preferences';

const HeroCanvas3D = dynamic(() => import('./HeroCanvas3D'), { ssr: false });
const readDesktop = () => window.matchMedia(desktopMotionQuery).matches;
const readServerPreference = () => false;
const followSpring = { duration: motionTokens.duration, bounce: 0 };

function subscribeDesktop(callback) {
  const media = window.matchMedia(desktopMotionQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroSection() {
  const reduce = usePrefersReducedMotion();
  const desktop = useSyncExternalStore(subscribeDesktop, readDesktop, readServerPreference);
  const effects = desktop && !reduce;
  const { hero } = homepage;
  const sceneRef = useRef(null);
  const scenePointer = useRef({ x: 0, y: 0 });
  const [mode, setMode] = useState('probing');
  const showFallback = useCallback(() => setMode('fallback'), []);
  const showScene = useCallback(() => setMode('ready'), []);
  const [inView, setInView] = useState(true);
  const scrollYProgress = useScrollProgress(sceneRef, 'top top', 'bottom top');
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -motionTokens.heroScrollDistance]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const reelScale = useTransform(scrollYProgress, [0, 1], [1, motionTokens.heroScrollScale]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const glowX = useSpring(pointerX, followSpring);
  const glowY = useSpring(pointerY, followSpring);

  useEffect(() => {
    // Give the initial 2D scene a frame before probing WebGL.
    const frame = requestAnimationFrame(() => {
      setMode(reduce || prefersReducedMotion() || !hasWebGL() ? 'fallback' : 'loading');
    });
    return () => cancelAnimationFrame(frame);
  }, [reduce]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  const use3D = !reduce && (mode === 'loading' || mode === 'ready');
  const ready = use3D && mode === 'ready';
  const moving = inView && !reduce;
  const fade = 'hero-layer absolute inset-0';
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
        data-moving={moving}
        onPointerMove={(event) => {
          if (reduce || event.pointerType === 'touch') return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const dx = event.clientX - bounds.left - bounds.width / 2;
          const dy = event.clientY - bounds.top - bounds.height / 2;
          scenePointer.current.x = dx / (bounds.width / 2);
          scenePointer.current.y = dy / (bounds.height / 2);
          if (effects) {
            pointerX.set(dx);
            pointerY.set(dy);
          }
        }}
        onPointerLeave={() => {
          scenePointer.current.x = 0;
          scenePointer.current.y = 0;
          pointerX.set(0);
          pointerY.set(0);
        }}
      >
        <m.div className="hero-reel absolute inset-0" aria-hidden="true" style={effects ? { scale: reelScale } : undefined}>
          {hero.scenes.map(({ id, image }, index) => (
            <div key={id} className="hero-shot" data-shot={id}>
              {index === 0 ? (
                <Image src={image} alt="" fill preload unoptimized className="hero-plate object-cover" />
              ) : (
                <div className="hero-plate absolute inset-0" style={{ backgroundImage: `url(${image})` }} />
              )}
            </div>
          ))}
        </m.div>
        {!ready && (
          <div className={`hero-effects pointer-events-none ${fade}`} aria-hidden="true">
            <HeroCanvas2D active={moving && mode === 'fallback'} pointer={scenePointer} />
          </div>
        )}
        {use3D && (
          <div className={`hero-effects pointer-events-none ${fade}${ready ? ' opacity-100' : ' opacity-0'}`} aria-hidden="true">
            <SceneBoundary onError={showFallback}>
              <HeroCanvas3D active={moving} pointer={scenePointer} onReady={showScene} onFailure={showFallback} />
            </SceneBoundary>
          </div>
        )}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        {effects && <m.div aria-hidden="true" className="hero-pointer-glow" style={{ x: glowX, y: glowY }} />}
        <m.div className="hero-copy relative z-10 mx-auto w-full max-w-5xl px-5 py-12 text-center sm:px-8 md:py-20" style={effects ? { y: contentY, opacity: contentOpacity } : undefined}>
          <a href={hero.portfolioLink.href} className="hero-float glass-dark glass-hover mx-auto inline-flex min-h-12 items-center gap-3 rounded-full px-4 text-sm font-medium text-white">
            <span className="hero-float-icon grid h-7 w-7 place-items-center rounded-full"><Icon name="code" className="h-4 w-4" /></span>
            {hero.portfolioLink.label}
            <Icon name="arrowRight" className="h-4 w-4 text-cyan-200" />
          </a>
          <p className="section-label mt-7">{hero.label}</p>
          <h1 id="hero-title" className="feature-title mx-auto mt-5 max-w-[52rem]">
            {titleLines.map((line, index) => (
              <span className="hero-line-mask" key={line}>
                <m.span className="hero-line" {...enter(index)}>{line}{index < titleLines.length - 1 ? ' ' : ''}</m.span>
              </span>
            ))}
          </h1>
          <m.p className="mx-auto mt-6 max-w-xl leading-relaxed text-slate-200 md:text-lg" {...enter(titleLines.length)}>{hero.description}</m.p>
          <div className="hero-actions mx-auto mt-8 flex max-w-xs flex-wrap justify-center gap-3 sm:max-w-none">
            <m.span className="max-sm:w-full" {...enter(titleLines.length + 1)}>
              <MagneticButton href={hero.primary.href} className="btn btn-feature btn-bright">{hero.primary.label}<Icon name="arrowRight" /></MagneticButton>
            </m.span>
            <m.span className="max-sm:w-full" {...enter(titleLines.length + 2)}>
              <MagneticButton href={site.quote.href} className="btn btn-feature btn-ghost">{site.quote.label}</MagneticButton>
            </m.span>
          </div>
        </m.div>
      </div>
    </section>
  );
}
