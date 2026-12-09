import Hero from '@/components/Hero';
import AboutSection from '@/components/AboutSection';
import Services from '@/components/Services';
import { ClientTrust, Testimonials, WhyChooseUs } from '@/components/TrustSections';
import AiHighlight from '@/components/AiHighlight';
import Projects from '@/components/Projects';
import TechStack from '@/components/TechStack';
import Contact from '@/components/Contact';
import { projects, services, stack, steps } from '@/lib/content';

const metrics = [
  { value: services.length, label: 'Service practices' },
  { value: projects.length, label: 'Portfolio entries' },
  { value: stack.length, label: 'Featured technologies' },
  { value: steps.length, label: 'Delivery stages' },
];

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="home-main relative grow">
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
  );
}
