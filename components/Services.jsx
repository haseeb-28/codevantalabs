'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import { services } from '@/lib/content';
import { cardStagger, desktopMotionQuery, scaleRevealVariants, revealViewport } from '@/lib/motion';

const serviceRows = [services.slice(0, 2), services.slice(2, 4), services.slice(4)];

function moveSpotlight(event) {
  if (event.pointerType !== 'mouse' || !window.matchMedia(desktopMotionQuery).matches) return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
  card.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
}

export default function Services() {
  const reduce = usePrefersReducedMotion();
  return (
    <section id="services" tabIndex={-1} aria-labelledby="services-title" className="tech-section py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="services-title" title="Software development and digital marketing">
          From web and mobile development to paid ads and SEO, choose the services your project needs.
        </SectionHeading>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-1">
          {serviceRows.map((row, rowIndex) => (
            <div key={row[0].id} className="expand-card-row contents [--expand-card-gap:1.25rem] lg:flex">
              {row.map((s, slot) => (
                <motion.article
                  key={s.id}
                  data-motion-reveal
                  className="service-card glass-dark glass-hover relative isolate overflow-clip rounded-[26px]"
                  aria-labelledby={`svc-${s.id}`}
                  onPointerMove={moveSpotlight}
                  variants={scaleRevealVariants}
                  custom={{ delay: cardStagger(rowIndex * 2 + slot) }}
                  initial={reduce ? false : 'hidden'}
                  whileInView="visible"
                  viewport={revealViewport}
                >
                  <div data-card-content className="relative flex h-full flex-col p-7 sm:p-8">
                    <span className="service-icon grid h-12 w-12 place-items-center rounded-2xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
                      <Icon name={s.icon} className="h-6 w-6" />
                    </span>

                    <h3 id={`svc-${s.id}`} className="mt-7 font-display text-[1.6rem] font-semibold leading-[1.1] text-white">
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

                    <ul className="mt-auto flex flex-wrap gap-2 pt-8" aria-label="Technologies">
                      {s.stack.map((t, index) => (
                        <li key={t} className="tag service-tag" style={{ '--tag-index': index }}>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
