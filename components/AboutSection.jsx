'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import Icon from './Icon';
import Process from './Process';
import SectionHeading from './SectionHeading';
import { homepage } from '@/lib/content';
import { cardStagger, entrance, revealVariants, revealViewport, tapScale } from '@/lib/motion';
import { site } from '@/lib/site';

const capabilityPaths = [
  'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 8h18m-11 3-2 2 2 2m4-4 2 2-2 2',
  'M4 19h16M7 15v-4m5 4V6m5 9v-6M4 5v14',
  'M7 17a4 4 0 1 1 .5-8 5 5 0 0 1 9.7 1 3.5 3.5 0 1 1 .3 7H7Zm5-4v7m-3-3 3 3 3-3',
];

const pathVariants = {
  hidden: { pathLength: 0 },
  visible: ({ delay }) => ({ pathLength: 1, transition: { ...entrance, delay } }),
};

const accentVariants = {
  hidden: { scaleY: 0 },
  visible: ({ delay }) => ({ scaleY: 1, transition: { ...entrance, delay } }),
};

export default function AboutSection() {
  const { about } = homepage;
  const reduce = usePrefersReducedMotion();
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title" className="tech-section py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:items-start lg:gap-20">
        <div>
          <SectionHeading id="about-title" title={about.title} eyebrow={`About ${site.name}`} stacked />
          <p className="mt-5 max-w-xl leading-relaxed text-slate-300">{about.description}</p>
          <motion.a href={site.quote.href} className="btn btn-primary mt-7" data-motion-tap whileTap={reduce ? undefined : tapScale}>
            {site.quote.label}
            <Icon name="arrowRight" />
          </motion.a>
        </div>
        <dl className="grid gap-3">
          {about.capabilities.map(({ label, detail }, index) => {
            const delay = cardStagger(index);
            return (
              <motion.div
                key={label}
                data-motion-reveal
                className="glass-dark relative rounded-2xl p-5 pl-14"
                variants={revealVariants}
                custom={{ delay }}
                initial={reduce ? false : 'hidden'}
                whileInView="visible"
                viewport={revealViewport}
              >
                <svg aria-hidden="true" className="absolute left-4 top-5 h-5 w-5 text-cyan-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <motion.path d={capabilityPaths[index]} variants={reduce ? undefined : pathVariants} custom={{ delay }} />
                </svg>
                <motion.span aria-hidden="true" data-motion-reveal className="absolute bottom-5 left-11 top-5 w-px origin-top bg-linear-to-b from-electric to-royal" variants={accentVariants} custom={{ delay }} />
                <dt className="font-display text-xl font-semibold">{label}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-300">{detail}</dd>
              </motion.div>
            );
          })}
        </dl>
      </div>
      <Process />
    </section>
  );
}
