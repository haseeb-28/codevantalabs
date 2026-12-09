import Navbar from '@/components/motion/Navbar';
import { site } from '@/lib/site';
import Reveal from '@/components/Reveal';

const title = `Privacy Policy | ${site.name}`;
const description = `How ${site.name} handles contact inquiries and how to request deletion.`;

export const metadata = {
  title,
  description,
  alternates: { canonical: '/privacy' },
  openGraph: {
    title,
    description,
    url: '/privacy',
    siteName: site.name,
    type: 'website',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/opengraph-image'],
  },
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="tech-section grow px-5 py-20 sm:px-8 lg:py-28">
        <article className="glass-dark mx-auto max-w-3xl rounded-[2rem] px-6 py-10 sm:px-10">
          <Reveal aboveFold>
            <h1 className="section-title">Privacy Policy</h1>
            <p className="mt-5 leading-relaxed text-slate-300">
              This policy explains how {site.name} handles information you send through this website.
            </p>
          </Reveal>

          <div className="mt-8 space-y-7 leading-relaxed text-slate-300">
            <section aria-labelledby="privacy-inquiries">
              <Reveal aboveFold>
                <h2 id="privacy-inquiries" className="mb-2 font-display text-2xl font-semibold text-white">Contact inquiries</h2>
                <p>
                  The contact form asks for your name, email address, the service you need, project details, and an optional company name.
                  Formspree processes submissions and delivers them to our email inbox. We use the information to respond to your inquiry and discuss your project.
                </p>
              </Reveal>
            </section>

            <section aria-labelledby="privacy-accounts">
              <Reveal aboveFold>
                <h2 id="privacy-accounts" className="mb-2 font-display text-2xl font-semibold text-white">Accounts and data sales</h2>
                <p>This website does not offer user accounts. We do not sell your personal data.</p>
              </Reveal>
            </section>

            <section aria-labelledby="privacy-retention">
              <Reveal aboveFold>
                <h2 id="privacy-retention" className="mb-2 font-display text-2xl font-semibold text-white">How long we keep inquiries</h2>
                <p>TODO: confirm retention period</p>
              </Reveal>
            </section>

            <section aria-labelledby="privacy-deletion">
              <Reveal aboveFold>
                <h2 id="privacy-deletion" className="mb-2 font-display text-2xl font-semibold text-white">Request deletion</h2>
                <p>
                  To ask us to delete your inquiry, email{' '}
                  <a href={`mailto:${site.email}`} className="wrap-anywhere font-medium text-cyan-200 underline underline-offset-2">{site.email}</a>.
                </p>
              </Reveal>
            </section>
          </div>
        </article>
      </main>
    </>
  );
}
