import { listCatalog } from '@/server/catalog';
import { route, json } from '@/lib/http';
export const GET = route(async (req) => {
  const s = new URL(req.url).searchParams;
  return json(await listCatalog('products', {
    q: s.get('q') || '',
    category: s.get('category') || '',
    brand: s.get('brand') || '',
    minPrice: s.get('minPrice') || '',
    maxPrice: s.get('maxPrice') || '',
    featured: s.get('featured') === 'true',
    sort: s.get('sort') || 'newest',
    inStock: s.get('stock') === 'true',
    page: parseInt(s.get('page') || '1', 10) || 1,
    limit: parseInt(s.get('limit') || '24', 10) || 24
  }));
});
