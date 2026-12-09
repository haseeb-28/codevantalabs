'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import { homepage, projectGroups } from '@/lib/content';
import { motionTokens, revealVariants } from '@/lib/motion';

export function ClientTrust() {
  const { partners } = homepage.trust;
  return (
    <section aria-labelledby="client-trust-title" className="tech-section py-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="client-trust-title" title={partners.length ? 'Companies That Trust Us' : 'Selected project disciplines'} stacked compact />
        <ul className="glass-dark mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 rounded-2xl px-5 py-4 text-center text-sm font-semibold text-slate-300">
          {partners.length ? partners.map(({ name, logo }) => (
            <li key={name}>
              {logo ? <Image src={logo} alt={name} width={144} height={48} className="h-12 w-36 object-contain" /> : name}
            </li>
          )) : projectGroups.map(({ id, label }) => <li key={id}>{label}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function WhyChooseUs() {
  const { pillars, reviews } = homepage.trust;
  const reduce = usePrefersReducedMotion();
  return (
    <section aria-labelledby="value-title" className="tech-section py-20 lg:py-28">
      <div className="mx-auto max-w-7xl overflow-x-clip px-5 pt-2 sm:px-8">
        <SectionHeading id="value-title" title="Why Choose Us" />
        <ul className="expand-card-row grid md:grid-cols-3 lg:flex">
          {pillars.map(({ icon, title, detail }, index) => (
            <motion.li
              key={title}
              data-motion-reveal
              custom={{ direction: index % 2 === 0 ? 'left' : 'right', delay: index * motionTokens.stagger }}
              variants={revealVariants}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true }}
            >
              <div className="why-card glass-dark relative h-full rounded-2xl">
                <span className="why-ring" aria-hidden="true" />
                <div data-card-content className="p-6 sm:p-8">
                  <Icon name={icon} className="h-7 w-7 text-cyan-200" />
                  <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-300">{detail}</p>
                </div>
              </div>
            </motion.li>
          ))}
        </ul>
        {reviews.length > 0 && (
          <ul aria-label="Independent reviews" className="mt-8 flex flex-wrap gap-3">
            {reviews.map(({ label, href }) => <li key={href}><a className="btn btn-ghost" href={href}>{label}</a></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}

export function Testimonials() {
  const { testimonials } = homepage.trust;
  return (
    <section aria-labelledby="feedback-title" className="tech-section py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="feedback-title" title={testimonials.length ? 'Client feedback' : 'Explore the work'} />
        {testimonials.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {testimonials.map(({ quote, name, role, company }) => (
              <figure key={quote} className="glass-dark rounded-2xl p-6 sm:p-8">
                <blockquote className="leading-relaxed">{quote}</blockquote>
                <figcaption className="mt-5 text-sm text-slate-300">
                  <span className="font-semibold text-white">{name}</span>
                  {(role || company) && <span className="block">{[role, company].filter(Boolean).join(', ')}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <a href="#projects" className="link-arrow">Read the case studies <Icon name="arrowRight" /></a>
        )}
      </div>
    </section>
  );
}
