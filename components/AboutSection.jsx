import Icon from './Icon';
import Process from './Process';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';

export default function AboutSection() {
  const { about } = homepage;
  return (
    <section id="about" aria-labelledby="about-title" className="tech-section border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:items-start lg:gap-20">
        <div>
          <p className="section-label">About {site.name}</p>
          <h2 id="about-title" className="section-title mt-4">{about.title}</h2>
          <p className="mt-5 max-w-xl leading-relaxed text-slate-300">{about.description}</p>
          <a href={site.quote.href} className="btn btn-primary mt-7">
            {site.quote.label}
            <Icon name="arrowRight" />
          </a>
        </div>
        <dl className="grid gap-3">
          {about.capabilities.map(({ label, detail }) => (
            <div key={label} className="glass-dark rounded-2xl p-5">
              <dt className="font-display text-xl font-semibold">{label}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-300">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Process />
    </section>
  );
}
