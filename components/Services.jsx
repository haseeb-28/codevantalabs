'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import { services } from '@/lib/content';
import { cardStagger, revealVariants, revealViewport } from '@/lib/motion';

export default function Services() {
  const reduce = usePrefersReducedMotion();
  return (
    <section id="services" tabIndex={-1} aria-labelledby="services-title" className="tech-section py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="services-title" title="Software development and digital marketing">
          From web and mobile development to paid ads and SEO, choose the services your project needs.
        </SectionHeading>

        <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
          {services.map((s, index) => (
            <motion.article
              key={s.id}
              data-motion-reveal
              className="glass-dark rounded-xl"
              aria-labelledby={`svc-${s.id}`}
              variants={revealVariants}
              custom={{ delay: cardStagger(index) }}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={revealViewport}
            >
              <div className="flex h-full flex-col p-6 sm:p-8">
                <span className="grid size-10 place-items-center rounded-lg border border-(--site-hairline) text-white">
                  <Icon name={s.icon} className="size-5" />
                </span>

                <h3 id={`svc-${s.id}`} className="mt-4 font-display text-2xl font-semibold leading-tight text-white">
                  {s.title}
                </h3>
                <p className="mt-4 max-w-[46ch] leading-relaxed text-slate-300">{s.summary}</p>

                <ul className="mt-6 space-y-2.5 text-[0.95rem] text-slate-200">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 flex-none rotate-45 bg-electric" />
                      {d}
                    </li>
                  ))}
                </ul>

                <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-6 text-sm text-(--site-muted)" aria-label="Technologies">
                  {s.stack.map((t) => (
                    <li key={t}>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
