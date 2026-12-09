import Icon from './Icon';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';

export default function AiHighlight() {
  const { ai } = homepage;
  return (
    <section id="ai" aria-labelledby="ai-title" className="tech-section py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="section-label">AI & machine learning</p>
        <h2 id="ai-title" className="section-title mt-4 max-w-3xl">{ai.title}</h2>
        <p className="mt-5 max-w-xl leading-relaxed text-slate-300">{ai.description}</p>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {ai.offerings.map(({ icon, title, detail }) => (
            <li key={title} className="glass-dark glass-hover rounded-2xl p-6 sm:p-8">
              <Icon name={icon} className="h-8 w-8 text-cyan-300" />
              <h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3>
              <p className="mt-3 leading-relaxed text-slate-300">{detail}</p>
            </li>
          ))}
        </ul>
        <a href={site.quote.href} className="btn btn-primary mt-8">{site.quote.label}</a>
      </div>
    </section>
  );
}
