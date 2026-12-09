'use client';

import { Component, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import FallbackBackground from './FallbackBackground';
import Icon from './Icon';
import { hasWebGL } from '@/lib/webgl';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';

const Canvas3D = dynamic(() => import('./Canvas3D'), { ssr: false, loading: () => null });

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

export default function Hero({ metrics }) {
  const reduce = useReducedMotion();
  const { hero } = homepage;
  const sceneRef = useRef(null);
  const [mode, setMode] = useState('fallback');
  const [inView, setInView] = useState(true);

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
  const fade = 'absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none';

  return (
    <section id="top" aria-labelledby="hero-title" className="tech-section">
      <div ref={sceneRef} className="hero-stage relative isolate grid place-items-center overflow-clip" data-moving={moving}>
        <div className="hero-reel absolute inset-0" aria-hidden="true">
          {hero.scenes.map(({ id, image }, index) => (
            <div key={id} className="hero-shot" data-shot={id}>
              {index === 0 ? (
                <Image src={image} alt="" fill preload unoptimized className="hero-plate object-cover" />
              ) : (
                <div className="hero-plate absolute inset-0" style={{ backgroundImage: `url(${image})` }} />
              )}
            </div>
          ))}
        </div>
        <div className={`hero-effects ${fade}${ready ? ' opacity-0' : ' opacity-100'}`}>
          <FallbackBackground animate={moving && !ready} showEmblem={!ready} />
        </div>
        {use3D && (
          <div className={`hero-effects ${fade}${ready ? ' opacity-100' : ' opacity-0'}`} aria-hidden="true">
            <SceneBoundary onError={() => setMode('fallback')}>
              <Canvas3D active={moving} onReady={() => setMode('ready')} />
            </SceneBoundary>
          </div>
        )}
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        <div className="hero-copy relative z-10 mx-auto w-full max-w-5xl px-5 py-12 text-center sm:px-8 md:py-20">
          <a href={hero.portfolioLink.href} className="hero-float glass-dark glass-hover mx-auto inline-flex min-h-12 items-center gap-3 rounded-full px-4 text-sm font-medium text-white">
            <span className="hero-float-icon grid h-7 w-7 place-items-center rounded-full"><Icon name="code" className="h-4 w-4" /></span>
            {hero.portfolioLink.label}
            <Icon name="arrowRight" className="h-4 w-4 text-cyan-200" />
          </a>
          <p className="section-label mt-7">{hero.label}</p>
          <h1 id="hero-title" className="mx-auto mt-5 max-w-[52rem] font-display text-[clamp(2.25rem,4.4vw,4.35rem)] font-semibold leading-[1.04] tracking-tight">
            {hero.title}
          </h1>
          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-slate-200 md:text-lg">{hero.description}</p>
          <div className="hero-actions mx-auto mt-8 flex max-w-xs flex-wrap justify-center gap-3 sm:max-w-none max-sm:[&>a]:w-full">
            <a href={hero.primary.href} className="btn hero-button-bright">{hero.primary.label}<Icon name="arrowRight" /></a>
            <a href={site.quote.href} className="btn btn-ghost">{site.quote.label}</a>
          </div>
        </div>
      </div>
      <div className="metric-band border-y border-white/10">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 py-4 sm:grid-cols-4 sm:px-8 sm:py-5">
          {metrics.map(({ value, label }) => (
            <div key={label} className="glass-dark glass-hover rounded-xl px-3 py-4 sm:px-5">
              <dt className="text-sm text-slate-300">{label}</dt>
              <dd className="mt-1 font-display text-3xl font-semibold text-cyan-300">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
