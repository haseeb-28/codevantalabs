'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LayoutGroup, motion, useScroll, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import * as m from 'motion/react-m';
import Logo from '@/components/Logo';
import Icon from '@/components/Icon';
import { site } from '@/lib/site';
import { revealVariants, staggerVariants, settle, tapScale } from '@/lib/motion';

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
  const pathname = usePathname();
  if (pathname === '/') return null;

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
  const activeRef = useRef('');
  const toggleRef = useRef(null);
  const reduce = usePrefersReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const blur = useTransform(scrollY, [40, 96], ['blur(0px)', 'blur(16px)']);
  const borderColor = useTransform(scrollY, [40, 96], ['rgba(165, 216, 255, 0)', 'rgba(165, 216, 255, 0.26)']);
  const tint = useTransform(scrollY, [40, 96], ['rgba(5, 10, 24, 0)', 'rgba(5, 10, 24, 0.36)']);

  // Keep the active-section highlight in sync with scrolling.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!isHome) return;
      const section = currentSection();
      if (section !== activeRef.current) {
        activeRef.current = section;
        setActive(section);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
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
    <>
      <m.div aria-hidden="true" className="nav-progress pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-linear-to-r from-electric to-royal motion-reduce:hidden" style={{ scaleX: scrollYProgress }} />
      <header className="home-nav tech-section sticky top-0 z-50 shrink-0" data-section={isHome ? active || 'hero' : undefined}>
        <m.div aria-hidden="true" className="pointer-events-none absolute inset-0 border-b border-transparent"
          style={{ backdropFilter: reduce ? 'none' : blur, borderColor, backgroundColor: tint }} />
        <nav className="nav-inner relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-8" aria-label="Main">
          <Logo href={`${homePrefix}#top`} dark />
  
          <LayoutGroup id="main-nav">
            <ul className="hidden items-center gap-7 lg:flex">
              {site.nav.map((item) => {
                const isActive = isHome && active === item.href.slice(1);
                return (
                  <li key={item.href}>
                    <a
                      href={homePrefix + item.href}
                      aria-current={isActive ? 'true' : undefined}
                      className={`relative py-2 text-sm hover:text-white ${isActive ? 'text-white' : 'text-slate-300'}`}
                    >
                      {item.label}
                      {isActive && (reduce ? (
                        <span aria-hidden="true" className="nav-underline" />
                      ) : (
                        <motion.span aria-hidden="true" className="nav-underline" layoutId="active-underline" transition={{ layout: settle }} />
                      ))}
                    </a>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
  
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <motion.a data-motion-tap whileTap={reduce ? undefined : tapScale} href={homePrefix + site.quote.href} onClick={closeMenu} className="btn btn-primary btn-sm whitespace-nowrap max-sm:px-3 max-sm:text-xs">
              {site.quote.label}
            </motion.a>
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
          <motion.nav id="mobile-menu" aria-label="Mobile" initial={reduce ? false : 'hidden'} animate="visible" variants={revealVariants} custom={{ direction: 'down' }} className="mobile-drawer glass-dark glass-chrome absolute inset-x-0 top-full max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain rounded-b-3xl px-5 pb-6 pt-2 lg:hidden" data-motion-reveal>
            <motion.ul className="flex flex-col" variants={reduce ? undefined : staggerVariants}>
              {site.nav.map((item) => {
                const isActive = isHome && active === item.href.slice(1);
                return (
                  <motion.li key={item.href} variants={reduce ? undefined : revealVariants} custom={{ direction: 'down' }} data-motion-reveal>
                    <a
                      href={homePrefix + item.href}
                      onClick={closeMenu}
                      aria-current={isActive ? 'true' : undefined}
                      className={`flex items-center justify-between border-b border-white/12 py-4 font-display text-xl ${
                        isActive ? 'text-cyan-300' : 'text-white'
                      }`}
                    >
                      {item.label}
                      <Icon name="arrowRight" className="h-5 w-5 text-slate-300" />
                    </a>
                  </motion.li>
                );
              })}
            </motion.ul>
          </motion.nav>
        ) : null}
      </header>
    </>
  );
}
