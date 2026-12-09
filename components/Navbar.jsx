'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import Icon from './Icon';
import { site } from '@/lib/site';

const SECTION_IDS = site.nav.map((item) => item.href.slice(1));

// The section whose top has passed 40% of the viewport is the one being read.
// Measured on scroll so the highlight reflects the current section boundaries.
function currentSection() {
  const probe = window.innerHeight * 0.4;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) return SECTION_IDS[SECTION_IDS.length - 1];
  let current = '';
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= probe) current = id;
  }
  return current;
}

export function TopContactBar() {
  return (
    <div className="home-contact-bar glass-dark relative z-40 shrink-0 border-x-0 border-t-0 text-slate-200">
      <div className="mx-auto flex h-full max-w-7xl flex-wrap content-center items-center gap-x-4 gap-y-1 px-3 text-xs sm:px-8">
        <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 hover:text-cyan-300 max-sm:w-full">
          <Icon name="mail" className="h-4 w-4" />
          {site.email}
        </a>
        <a href={site.phoneHref} className="inline-flex items-center gap-2 hover:text-cyan-300">
          <Icon name="phone" className="h-4 w-4" />
          {site.phone}
        </a>
        <a href={site.whatsapp} className="inline-flex items-center gap-2 hover:text-cyan-300 sm:ml-auto">
          <Icon name="chat" className="h-4 w-4" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}

export default function Navbar() {
  const isHome = usePathname() === '/';
  const homePrefix = isHome ? '' : '/';
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const toggleRef = useRef(null);

  // Keep the active-section highlight in sync with scrolling.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive(currentSection());
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    if (!isHome) return undefined;
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHome]);

  // While the mobile menu is open: lock page scroll, close on Escape or when the window grows to desktop width.
  useEffect(() => {
    if (!open) return undefined;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onWiden = (e) => e.matches && setOpen(false);

    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onWiden);
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onWiden);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="home-nav tech-section glass-dark sticky top-0 z-50 shrink-0 border-x-0 border-t-0" data-section={isHome ? active || 'hero' : undefined}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-8" aria-label="Main">
        <Logo href={`${homePrefix}#top`} dark />

        <ul className="hidden items-center gap-7 lg:flex">
          {site.nav.map((item) => {
            const isActive = isHome && active === item.href.slice(1);
            return (
              <li key={item.href}>
                <a
                  href={homePrefix + item.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative py-2 text-sm transition-colors hover:text-white motion-reduce:transition-none ${isActive ? 'text-white' : 'text-slate-300'}`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-linear-to-r from-electric to-royal transition-transform duration-300 motion-reduce:transition-none ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <a href={homePrefix + site.quote.href} onClick={closeMenu} className="btn btn-primary btn-sm whitespace-nowrap max-sm:px-3 max-sm:text-xs">
            {site.quote.label}
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full text-white lg:hidden"
            aria-expanded={open}
            aria-controls={open ? 'mobile-menu' : undefined}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </nav>

      {open ? (
        <nav id="mobile-menu" aria-label="Mobile" className="glass-dark glass-chrome absolute inset-x-0 top-full max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain rounded-b-3xl px-5 pb-6 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {site.nav.map((item) => {
              const isActive = isHome && active === item.href.slice(1);
              return (
                <li key={item.href}>
                  <a
                    href={homePrefix + item.href}
                    onClick={closeMenu}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex items-center justify-between border-b border-white/12 py-4 font-display text-xl transition-colors motion-reduce:transition-none ${
                      isActive ? 'text-cyan-300' : 'text-white'
                    }`}
                  >
                    {item.label}
                    <Icon name="arrowRight" className="h-5 w-5 text-slate-300" />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
