// Single source of truth for brand details used across the site.
export const site = {
  name: 'CodeVanta Labs',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://codevantalabs.vercel.app',
  logo: '/logo-emblem.webp',
  tagline: 'Your idea. Our code.',
  description:
    'CodeVanta Labs designs, builds and scales web platforms, mobile apps, AI systems, data products and growth campaigns.',
  email: 'thecodevantalabs@gmail.com',
  phone: '+92 3265889969',
  phoneHref: 'tel:+923265889969',
  whatsapp: 'https://wa.me/923265889969',
  quote: { label: 'Start a Project', href: '#contact' },
  socials: [
    { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/codevanta-labs/' },
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/codevantalabs' },
    { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/people/CodeVanta-Labs/61596270297538/' },
    { label: 'TikTok', icon: 'tiktok', href: 'https://www.tiktok.com/@codevantalabs' },
  ],
  // Order matches the page. Each href must match a section id in app/page.jsx.
  nav: [
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'AI & ML', href: '#ai' },
    { label: 'Projects', href: '#projects' },
    { label: 'Stack', href: '#stack' },
    { label: 'Contact', href: '#contact' },
  ],
};
