import ContactForm from './ContactForm';
import Icon from './Icon';
import { site } from '@/lib/site';

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="tech-section relative overflow-clip border-t border-white/10 py-20 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.12),transparent)]"
      />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="section-title">
            {site.quote.label}
          </h2>
          <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-slate-300">
            Tell us what you are building. We will come back with questions, a rough plan and an estimate.
          </p>

          <dl className="mt-12 space-y-7">
            <div>
              <dt className="text-sm text-slate-300">Email</dt>
              <dd className="mt-1.5">
                <a href={`mailto:${site.email}`} className="inline-flex max-w-full items-center gap-3 break-all font-display text-xl text-slate-100 transition-colors hover:text-cyan-200 motion-reduce:transition-none sm:text-2xl">
                  <Icon name="mail" className="h-5 w-5 text-cyan-200" />
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate-300">Phone</dt>
              <dd className="mt-1.5">
                <a href={site.phoneHref} className="inline-flex max-w-full items-center gap-3 break-all font-display text-xl text-slate-100 transition-colors hover:text-cyan-200 motion-reduce:transition-none sm:text-2xl">
                  <Icon name="phone" className="h-5 w-5 text-cyan-200" />
                  {site.phone}
                </a>
              </dd>
            </div>
          </dl>

          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-10">
            <Icon name="chat" className="h-5 w-5 text-cyan-200" />
            Chat on WhatsApp
          </a>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
