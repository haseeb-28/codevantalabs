'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useSpring } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { useScrollProgress } from '@/lib/scroll';
import SectionHeading from './SectionHeading';
import { steps } from '@/lib/content';
import { settle } from '@/lib/motion';

export default function Process() {
  const listRef = useRef(null);
  const lastActive = useRef(-1);
  const [active, setActive] = useState(-1);
  const reduce = usePrefersReducedMotion();
  const scrollYProgress = useScrollProgress(listRef, 'top center', 'bottom center');
  const lineProgress = useSpring(scrollYProgress, { duration: settle.duration, bounce: 0 });

  const updateActive = () => {
    const list = listRef.current;
    if (!list) return;

    const center = window.innerHeight / 2;
    let current = -1;
    for (const [index, step] of Array.from(list.children).entries()) {
      const bounds = step.getBoundingClientRect();
      if ((bounds.top + bounds.bottom) / 2 <= center) current = index;
    }
    if (current !== lastActive.current) {
      lastActive.current = current;
      setActive(current);
    }
  };

  useMotionValueEvent(scrollYProgress, 'change', updateActive);

  useEffect(() => {
    const frame = requestAnimationFrame(updateActive);
    window.addEventListener('resize', updateActive);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  return (
    <section id="process" tabIndex={-1} aria-labelledby="process-title" className="relative mt-14 lg:mt-20">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 sm:px-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading as="h3" id="process-title" title="How a project runs" stacked>
            Four stages, each ending with something you can review before we move on.
          </SectionHeading>
        </div>
        <div className="relative">
          <div aria-hidden="true" className="absolute bottom-5 left-[21px] top-5 w-px bg-white/15">
            <motion.div className="process-progress h-full w-full origin-top bg-linear-to-b from-electric to-royal" style={{ scaleY: reduce ? 1 : lineProgress }} />
          </div>

          <ol ref={listRef} className="relative grid gap-6">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="process-step relative grid grid-cols-[44px_minmax(0,1fr)] items-start gap-4 sm:gap-6"
                data-step-state={i === active ? 'active' : i < active ? 'done' : 'upcoming'}
                aria-current={i === active ? 'step' : undefined}
              >
                <span className="process-dot glass-lens grid h-11 w-11 place-items-center rounded-full font-display text-sm font-semibold text-cyan-200">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="process-card glass-dark rounded-2xl p-5 sm:p-6">
                  <h4 className="font-display text-2xl font-semibold leading-tight text-slate-100">{step.title}</h4>
                  <p className="mt-3 leading-relaxed text-slate-300">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
