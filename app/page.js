import { existsSync } from 'node:fs';
import { join } from 'node:path';
import HeroSection from '@/components/hero/HeroSection';
import Navbar from '@/components/motion/Navbar';
import AboutSection from '@/components/AboutSection';
import Services from '@/components/Services';
import { ClientTrust, Testimonials, WhyChooseUs } from '@/components/TrustSections';
import AiHighlight from '@/components/AiHighlight';
import Projects from '@/components/Projects';
import TechStack from '@/components/TechStack';
import Contact from '@/components/Contact';

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="home-main relative grow">
        <HeroSection />
        <ClientTrust />
        <AboutSection />
        <Services />
        <WhyChooseUs />
        <AiHighlight />
        <Projects bookSoundAvailable={existsSync(join(process.cwd(), 'public', 'sfx', 'page.mp3'))} />
        <Testimonials />
        <TechStack />
        <Contact />
      </main>
    </>
  );
}
