import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource-variable/sora';
import './globals.css';
import Navbar, { TopContactBar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import { site } from '@/lib/site';

export const metadata = {
  title: 'CodeVanta Labs | Software, AI & Digital Growth',
  description: site.description,
  openGraph: {
    title: 'CodeVanta Labs',
    description: 'We engineer modern software, AI solutions and digital growth engines.',
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#050a18',
  colorScheme: 'light',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <a href="#main" className="skip-link">Skip to content</a>
        <TopContactBar />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
