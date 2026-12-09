import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource-variable/sora';
import localFont from 'next/font/local';
import './globals.css';
import Navbar, { TopContactBar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import SmoothScroll from '@/components/SmoothScroll';
import MotionProvider from '@/components/MotionProvider';
import { motionCss } from '@/lib/motion';
import { site } from '@/lib/site';

const displayFont = localFont({
  src: [
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-500-normal.woff2', weight: '500' },
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-600-normal.woff2', weight: '600' },
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-preloaded-display',
  display: 'optional',
  fallback: ['Chakra Petch', 'sans-serif'],
});

const bodyFont = localFont({
  src: '../node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2',
  weight: '100 800',
  variable: '--font-preloaded-body',
  display: 'optional',
  fallback: ['Sora Variable', 'sans-serif'],
});

const metadataBase = new URL(site.url);
const canonical = new URL('/', metadataBase).href;
const title = 'CodeVanta Labs | Software, AI & Digital Growth';
const images = [{
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'CodeVanta Labs — Software, AI & Digital Growth',
}];

export const metadata = {
  metadataBase,
  title,
  description: site.description,
  alternates: { canonical },
  openGraph: {
    title,
    description: site.description,
    url: canonical,
    siteName: site.name,
    type: 'website',
    images,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: site.description,
    images,
  },
};

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: canonical,
  logo: new URL(site.logo, metadataBase).href,
  email: site.email,
  sameAs: site.socials.map(({ href }) => href),
};

export const viewport = {
  themeColor: '#050a18',
  colorScheme: 'light',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`} style={motionCss} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }}
        />
        <a href="#main" className="skip-link">Skip to content</a>
        <SmoothScroll />
        <MotionProvider>
          <TopContactBar />
          <Navbar />
          {children}
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
