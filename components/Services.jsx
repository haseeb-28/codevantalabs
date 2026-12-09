import TiltCard from './TiltCard';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import { services } from '@/lib/content';

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="tech-section border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="services-title" title="Software development and digital marketing">
          From web and mobile development to paid ads and SEO, choose the services your project needs.
        </SectionHeading>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {services.map((s, i) => (
            <TiltCard key={s.id} className={i < 4 ? 'lg:col-span-3' : 'lg:col-span-2'} aria-labelledby={`svc-${s.id}`}>
              <div className="flex h-full flex-col p-7 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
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
                  {s.stack.map((t) => (
                    <li key={t} className="tag">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
