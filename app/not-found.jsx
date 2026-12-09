import Navbar from '@/components/motion/Navbar';
import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Reveal from '@/components/Reveal';
import { homepage } from '@/lib/content';
import { site } from '@/lib/site';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="tech-section relative isolate grid grow place-items-center overflow-clip px-5 py-20 sm:px-8 lg:py-28">
        <Image src={homepage.hero.scenes[0].image} alt="" fill unoptimized className="pointer-events-none object-cover" />
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        <Reveal aboveFold className="glass-dark relative w-full max-w-2xl rounded-[2rem] px-6 py-12 text-center sm:px-12">
          <p className="section-label">404</p>
          <h1 className="feature-title mt-4">Page not found</h1>
          <p className="section-description mx-auto mt-4 max-w-md leading-relaxed">
            Check the address or return to the {site.name} homepage.
          </p>
          <Link href="/" className="btn btn-feature btn-bright mt-7">
            Return home
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </Reveal>
      </main>
    </>
  );
}
