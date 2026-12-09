import { listCatalog } from '@/server/catalog';
import { collectSitemapItems } from '@/lib/sitemap-catalog';
import { approvedProjects } from '@/lib/project-gallery';
export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const [services, products] = await Promise.all([
    collectSitemapItems('services', listCatalog),
    collectSitemapItems('products', listCatalog)
  ]);
  return [
    '',
    '/about',
    '/services',
    '/products',
    '/contact',
    '/service-areas',
    '/faq',
    ...(approvedProjects().length ? ['/projects'] : []),
    ...services.map(x => `/services/${x.slug}`),
    ...products.map(x => `/products/${x.slug}`)
  ].map(path => ({ url: base + path }));
}
