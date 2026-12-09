import { site } from '@/lib/site';

export default function sitemap() {
  return ['/', '/privacy'].map((path) => ({ url: new URL(path, site.url).href }));
}
