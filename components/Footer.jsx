import Link from 'next/link';
import Icon from './Icon';
import Logo from './Logo';
import BackToTop from './BackToTop';
import Reveal from './Reveal';
import { site } from '@/lib/site';
import { motionTokens } from '@/lib/motion';

const linkStyle = 'footer-link text-sm text-slate-300 hover:text-cyan-200';

export default function Footer() {
  const year = new Date().getFullYear();
  const contactLinks = [
    { label: site.email, href: `mailto:${site.email}`, icon: 'mail' },
    { label: site.phone, href: site.phoneHref, icon: 'phone' },
    { label: 'Chat on WhatsApp', href: site.whatsapp, icon: 'chat' },
  ];

  return (
    <footer className="tech-section px-5 py-8 sm:px-8 sm:py-12">
      <div className="glass-dark mx-auto max-w-[76rem] rounded-[2rem] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-9 py-9 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.85fr_1fr] lg:gap-12 lg:py-12">
          <Reveal className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Logo href="/#top" size={36} dark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">{site.description}</p>
            <a href={`/${site.quote.href}`} className="btn btn-primary btn-sm mt-5">
              {site.quote.label}
              <Icon name="arrowRight" className="h-4 w-4" />
            </a>
          </Reveal>

          <Reveal delay={motionTokens.stagger}>
          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className="font-display text-lg font-semibold text-white">Explore</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {site.nav.map(({ href, label }) => (
                <li key={href}><a href={`/${href}`} className={`inline-flex min-h-8 items-center ${linkStyle}`}>{label}</a></li>
              ))}
            </ul>
          </nav>
          </Reveal>

          <Reveal className="min-w-0" delay={motionTokens.stagger * 2}>
            <h2 className="font-display text-lg font-semibold text-white">Contact</h2>
            <ul className="mt-3 space-y-1">
              {contactLinks.map(({ href, label, icon }) => (
                <li key={href}>
                  <a href={href} className={`inline-flex min-h-8 max-w-full items-center gap-2.5 ${linkStyle}`}>
                    <Icon name={icon} className="h-4 w-4 shrink-0 text-cyan-300" />
                    <span className="wrap-anywhere">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-white/12 py-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-xs leading-relaxed text-slate-300">© {year} {site.name}. All rights reserved.</p>
            <Link href="/privacy" className="footer-link text-xs text-slate-300 underline underline-offset-4 hover:text-cyan-200">Privacy Policy</Link>
          </div>
          <nav aria-label="Social media">
            <ul className="flex flex-wrap gap-2.5">
              {site.socials.map(({ href, label, icon }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${site.name} on ${label} (opens in a new tab)`}
                    className="glass-dark glass-hover grid h-11 w-11 place-items-center rounded-full text-slate-100 hover:text-cyan-200"
                  >
                    <Icon name={icon} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <BackToTop />
    </footer>
  );
}
