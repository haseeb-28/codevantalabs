'use client';

import { useEffect, useRef } from 'react';
import { edges, particlePositions, vertices } from './constellation';

export default function HeroCanvas2D({ active, pointer }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    let frame;
    let width = 0;
    let height = 0;
    let dpr = 0;
    let pitch = 0.15;
    let yaw = 0.24;

    function draw() {
      context.clearRect(0, 0, width, height);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);
      const focalLength = height * 1.24;

      function project(x, y, z) {
        const depth = z * cosY - x * sinY;
        const perspective = focalLength / (6 - (y * sinX + depth * cosX));
        return [
          width / 2 + (x * cosY + z * sinY) * perspective,
          height / 2 - (y * cosX - depth * sinX) * perspective,
        ];
      }

      const corners = vertices.map(([x, y, z]) => project(x * 1.45, y * 1.45, z * 1.45));
      context.beginPath();
      for (const [a, b] of edges) {
        context.moveTo(...corners[a]);
        context.lineTo(...corners[b]);
      }
      context.strokeStyle = 'rgb(121 229 255 / 0.72)';
      context.stroke();

      context.fillStyle = 'rgb(159 220 255 / 0.7)';
      for (let i = 0; i < particlePositions.length; i += 3) {
        const [x, y] = project(particlePositions[i], particlePositions[i + 1], particlePositions[i + 2]);
        context.fillRect(x, y, 1.35, 1.35);
      }
    }

    function resize() {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (width === nextWidth && height === nextHeight && dpr === nextDpr) return;
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function update() {
      const nextPitch = 0.15 - pointer.current.y * 0.16;
      const nextYaw = 0.24 + pointer.current.x * 0.23;
      if (Math.abs(nextPitch - pitch) + Math.abs(nextYaw - yaw) > 0.0005) {
        pitch += (nextPitch - pitch) * 0.12;
        yaw += (nextYaw - yaw) * 0.12;
        draw();
      }
      frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (active) frame = requestAnimationFrame(update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active, pointer]);

  return <canvas ref={ref} data-hero-canvas="2d" className="block h-full w-full" />;
}
