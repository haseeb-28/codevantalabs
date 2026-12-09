import Navbar, { TopContactBar } from '@/components/Navbar';
import Hero from '@/components/Hero';
import AboutSection from '@/components/AboutSection';
import Services from '@/components/Services';
import { ClientTrust, Testimonials, WhyChooseUs } from '@/components/TrustSections';
import AiHighlight from '@/components/AiHighlight';
import Projects from '@/components/Projects';
import TechStack from '@/components/TechStack';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { projects, services, stack, steps } from '@/lib/content';

const metrics = [
  { value: services.length, label: 'Service practices' },
  { value: projects.length, label: 'Portfolio entries' },
  { value: stack.length, label: 'Featured technologies' },
  { value: steps.length, label: 'Delivery stages' },
];

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <TopContactBar />
      <Navbar />
      <main id="main" tabIndex={-1} className="home-main relative">
        <Hero metrics={metrics} />
        <ClientTrust />
        <AboutSection />
        <Services />
        <WhyChooseUs />
        <AiHighlight />
        <Projects />
        <Testimonials />
        <TechStack />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
