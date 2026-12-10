'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

const poster = '/hero/poster.webp';

function BackgroundVideo() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!window.IntersectionObserver) return;

    const observer = new IntersectionObserver(([entry]) => {
      video.autoplay = entry.isIntersecting;
      if (entry.isIntersecting) {
        // If autoplay is blocked, the poster stays visible.
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      className="hero-background-video absolute inset-0 size-full object-cover"
      data-playing={playing}
      src="/hero/bg.mp4"
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      onPlaying={() => setPlaying(true)}
      onError={() => setPlaying(false)}
    />
  );
}

export default function HeroVideo() {
  const [eligible, setEligible] = useState(false);
  const [posterLoaded, setPosterLoaded] = useState(false);
  const [posterPainted, setPosterPainted] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    const connection = navigator.connection;
    const update = () => setEligible(media.matches && connection?.saveData !== true);
    update();
    media.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!eligible || !posterLoaded) return;
    // Give the preloaded poster a paint before mounting the equally sized video.
    let paintFrame;
    const loadFrame = requestAnimationFrame(() => {
      paintFrame = requestAnimationFrame(() => setPosterPainted(true));
    });
    return () => {
      cancelAnimationFrame(loadFrame);
      if (paintFrame !== undefined) cancelAnimationFrame(paintFrame);
    };
  }, [eligible, posterLoaded]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Image src={poster} alt="" fill preload unoptimized className="object-cover" onLoad={() => setPosterLoaded(true)} />
      {eligible && posterPainted && <BackgroundVideo />}
      <div className="hero-scrim absolute inset-0" />
    </div>
  );
}
