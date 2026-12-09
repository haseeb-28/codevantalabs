'use client';

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useScrollProgress } from '@/lib/scroll';
import FallbackBackground from './FallbackBackground';
import Icon from './Icon';
import { hasWebGL } from '@/lib/webgl';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';
import { desktopMotionQuery, motionTokens, revealVariants, tapScale } from '@/lib/motion';

const Canvas3D = dynamic(() => import('./Canvas3D'), { ssr: false, loading: () => null });
const readDesktop = () => window.matchMedia(desktopMotionQuery).matches;
const readServerDesktop = () => false;
const followSpring = { duration: motionTokens.duration, bounce: 0 };

function subscribeDesktop(callback) {
  const media = window.matchMedia(desktopMotionQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function HeroButton({ children, enabled, href, className }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, followSpring);
  const y = useSpring(0, followSpring);
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      href={href}
      data-motion-tap
      whileTap={reduce ? undefined : tapScale}
      className={`hero-magnet max-sm:w-full ${className}`}
      style={enabled ? { x, y } : undefined}
      onPointerMove={(event) => {
        if (!enabled || event.pointerType !== 'mouse' || event.currentTarget.matches(':focus-visible')) return;
        // Read the stationary wrapper so the button's movement cannot feed back into the calculation.
        const bounds = event.currentTarget.parentElement.getBoundingClientRect();
        const dx = (event.clientX - bounds.left) / bounds.width - 0.5;
        const dy = (event.clientY - bounds.top) / bounds.height - 0.5;
        const divisor = Math.max(0.5, Math.hypot(dx, dy));
        x.set(dx / divisor * motionTokens.magnetDistance);
        y.set(dy / divisor * motionTokens.magnetDistance);
      }}
      onPointerLeave={reset}
      onFocus={reset}
    >
      {children}
    </motion.a>
  );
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

export default function Hero() {
  const reduce = useReducedMotion();
  const desktop = useSyncExternalStore(subscribeDesktop, readDesktop, readServerDesktop);
  const effects = desktop && !reduce;
  const { hero } = homepage;
  const sceneRef = useRef(null);
  const [mode, setMode] = useState('fallback');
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
      setMode(reduce || !hasWebGL() ? 'fallback' : 'loading');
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

  const use3D = !reduce && mode !== 'fallback';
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
          if (!effects || event.pointerType !== 'mouse') return;
          const bounds = event.currentTarget.getBoundingClientRect();
          pointerX.set(event.clientX - bounds.left - bounds.width / 2);
          pointerY.set(event.clientY - bounds.top - bounds.height / 2);
        }}
        onPointerLeave={() => {
          pointerX.set(0);
          pointerY.set(0);
        }}
      >
        <motion.div className="hero-reel absolute inset-0" aria-hidden="true" style={effects ? { scale: reelScale } : undefined}>
          {hero.scenes.map(({ id, image }, index) => (
            <div key={id} className="hero-shot" data-shot={id}>
              {index === 0 ? (
                <Image src={image} alt="" fill preload unoptimized className="hero-plate object-cover" />
              ) : (
                <div className="hero-plate absolute inset-0" style={{ backgroundImage: `url(${image})` }} />
              )}
            </div>
          ))}
        </motion.div>
        <div className={`hero-effects ${fade}${ready ? ' opacity-0' : ' opacity-100'}`}>
          <FallbackBackground animate={false} showEmblem={!ready} />
        </div>
        {use3D && (
          <div className={`hero-effects ${fade}${ready ? ' opacity-100' : ' opacity-0'}`} aria-hidden="true">
            <SceneBoundary onError={showFallback}>
              <Canvas3D active={false} onReady={showScene} onContextLost={showFallback} />
            </SceneBoundary>
          </div>
        )}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        {effects && <motion.div aria-hidden="true" className="hero-pointer-glow" style={{ x: glowX, y: glowY }} />}
        <motion.div className="hero-copy relative z-10 mx-auto w-full max-w-5xl px-5 py-12 text-center sm:px-8 md:py-20" style={effects ? { y: contentY, opacity: contentOpacity } : undefined}>
          <a href={hero.portfolioLink.href} className="hero-float glass-dark glass-hover mx-auto inline-flex min-h-12 items-center gap-3 rounded-full px-4 text-sm font-medium text-white">
            <span className="hero-float-icon grid h-7 w-7 place-items-center rounded-full"><Icon name="code" className="h-4 w-4" /></span>
            {hero.portfolioLink.label}
            <Icon name="arrowRight" className="h-4 w-4 text-cyan-200" />
          </a>
          <p className="section-label mt-7">{hero.label}</p>
          <h1 id="hero-title" className="feature-title mx-auto mt-5 max-w-[52rem]">
            {titleLines.map((line, index) => (
              <span className="hero-line-mask" key={line}>
                <motion.span className="hero-line" {...enter(index)}>{line}{index < titleLines.length - 1 ? ' ' : ''}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="mx-auto mt-6 max-w-xl leading-relaxed text-slate-200 md:text-lg" {...enter(titleLines.length)}>{hero.description}</motion.p>
          <div className="hero-actions mx-auto mt-8 flex max-w-xs flex-wrap justify-center gap-3 sm:max-w-none">
            <motion.span className="max-sm:w-full" {...enter(titleLines.length + 1)}>
              <HeroButton enabled={effects} href={hero.primary.href} className="btn btn-feature btn-bright">{hero.primary.label}<Icon name="arrowRight" /></HeroButton>
            </motion.span>
            <motion.span className="max-sm:w-full" {...enter(titleLines.length + 2)}>
              <HeroButton enabled={effects} href={site.quote.href} className="btn btn-feature btn-ghost">{site.quote.label}</HeroButton>
            </motion.span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
