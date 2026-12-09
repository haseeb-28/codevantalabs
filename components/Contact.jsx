import ContactForm from './ContactForm';
import AmbientOrb from './AmbientOrb';
import Reveal from './Reveal';
import Icon from './Icon';
import SectionHeading from './SectionHeading';
import { site } from '@/lib/site';

export default function Contact() {
  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="tech-section relative overflow-clip py-20 lg:py-28">
      <AmbientOrb
        className="-right-40 top-10 h-[520px] w-[520px] bg-[radial-gradient(closest-side,rgb(37_99_235/0.12),transparent)]"
      />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading id="contact-title" title={site.quote.label} stacked />
          <Reveal>
            <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-slate-300">
              Tell us what you are building. We will come back with questions, a rough plan and an estimate.
            </p>
          </Reveal>

          <dl className="mt-12 space-y-4">
            <div className="direct-contact glass-dark glass-hover rounded-2xl p-4">
              <dt className="text-sm text-slate-300">Email</dt>
              <dd className="mt-1.5">
                <a href={`mailto:${site.email}`} className="inline-flex max-w-full items-center gap-3 break-all font-display text-xl text-slate-100 hover:text-cyan-200 sm:text-2xl">
                  <Icon name="mail" className="direct-contact-icon h-5 w-5 shrink-0 text-cyan-200" />
                  {site.email}
                </a>
              </dd>
            </div>
            <div className="direct-contact glass-dark glass-hover rounded-2xl p-4">
              <dt className="text-sm text-slate-300">Phone</dt>
              <dd className="mt-1.5">
                <a href={site.phoneHref} className="inline-flex max-w-full items-center gap-3 break-all font-display text-xl text-slate-100 hover:text-cyan-200 sm:text-2xl">
                  <Icon name="phone" className="direct-contact-icon h-5 w-5 shrink-0 text-cyan-200" />
                  {site.phone}
                </a>
              </dd>
            </div>
          </dl>

          <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="direct-contact glass-dark glass-hover mt-4 flex items-center gap-3 rounded-2xl p-4 text-slate-100 hover:text-cyan-200">
            <Icon name="chat" className="direct-contact-icon h-5 w-5 shrink-0 text-cyan-200" />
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
