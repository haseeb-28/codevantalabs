'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import SectionHeading from './SectionHeading';
import { steps } from '@/lib/content';

export default function Process() {
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 80%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });

  return (
    <section id="process" aria-labelledby="process-title" className="relative mt-14 lg:mt-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading as="h3" id="process-title" title="How a project runs">
          Four stages, each ending with something you can review before we move on.
        </SectionHeading>

        <div className="relative">
          {/* Progress line: vertical on mobile, horizontal on desktop */}
          <div aria-hidden="true" className="absolute bottom-2 left-[21px] top-2 w-px bg-white/15 motion-reduce:hidden lg:hidden">
            <motion.div className="h-full w-full origin-top bg-linear-to-b from-electric to-royal" style={{ scaleY: progress }} />
          </div>
          <div aria-hidden="true" className="absolute left-0 right-0 top-[21px] hidden h-px bg-white/15 lg:block motion-reduce:lg:hidden">
            <motion.div className="h-full w-full origin-left bg-linear-to-r from-electric to-royal" style={{ scaleX: progress }} />
          </div>

          <ol ref={listRef} className="relative grid gap-12 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, i) => (
              <li key={step.title} className="relative grid grid-cols-[44px_1fr] gap-5 lg:block">
                <span className="grid h-11 w-11 glass-lens place-items-center rounded-full font-display text-sm font-semibold text-cyan-200">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="lg:mt-8">
                  <h4 className="font-display text-2xl font-semibold leading-tight text-slate-100">{step.title}</h4>
                  <p className="mt-3 max-w-[34ch] leading-relaxed text-slate-300">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
