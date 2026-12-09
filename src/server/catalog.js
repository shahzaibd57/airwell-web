import { connectDB } from '@/lib/db';
import { seedServices, seedProducts, defaultSettings } from '@/lib/catalog';
import { Service, Product, Settings, Review } from '@/models';
const serialize = x => JSON.parse(JSON.stringify(x));

export async function getSettings() {
  if (!process.env.MONGODB_URI)
    return defaultSettings;
  await connectDB();
  const s = await Settings.findOne({ key: 'main' }).lean();
  return s ? { ...defaultSettings, ...serialize(s) } : defaultSettings;
}

export async function listCatalog(type, { featured = false, q = '', category = '', brand = '', minPrice = '', maxPrice = '', page = 1, limit = 24, sort = 'newest', inStock = false } = {}) {
  const Model = type === 'services' ? Service : Product;
  const preview = !process.env.MONGODB_URI;
  const safeLimit = Math.min(60, Math.max(1, limit));
  const safePage = Math.min(1000, Math.max(1, page));
  const regex = q ? new RegExp(q.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
  const safeBrand = type === 'products' ? String(brand).slice(0, 100) : '';
  const minMinor = type === 'products' && minPrice !== '' && Number.isFinite(Number(minPrice)) && Number(minPrice) >= 0 ? Math.round(Number(minPrice) * 100) : null;
  const maxMinor = type === 'products' && maxPrice !== '' && Number.isFinite(Number(maxPrice)) && Number(maxPrice) >= 0 ? Math.round(Number(maxPrice) * 100) : null;
  let sortBy = sort === 'price-low' ? { priceMinor: 1 } : sort === 'price-high' ? { priceMinor: -1 } : { createdAt: -1 };
  if (preview) {
    let items = (type === 'services' ? seedServices : seedProducts).filter(x => (!featured || x.featured) && (!category || x.category === category) && (!safeBrand || x.brand === safeBrand) && (minMinor === null || x.priceMinor >= minMinor) && (maxMinor === null || x.priceMinor <= maxMinor) && (!regex || regex.test([x.name, x.description, x.sku, x.brand, x.modelNumber].filter(Boolean).join(' '))) && (!inStock || x.stock > 0));
    if (sort === 'price-low' || sort === 'price-high')
      items = items.sort((a, b) => (a.priceMinor - b.priceMinor) * (sort === 'price-low' ? 1 : -1));
    return {
      items: items.slice((safePage - 1) * safeLimit, safePage * safeLimit),
      total: items.length,
      page: safePage,
      limit: safeLimit,
      preview
    };
  }
  await connectDB();
  const filter = {
    status: 'published',
    ...(featured ? { featured: true } : {}),
    ...(category ? { category } : {}),
    ...(safeBrand ? { brand: safeBrand } : {}),
    ...((minMinor !== null || maxMinor !== null) ? { priceMinor: { ...(minMinor !== null ? { $gte: minMinor } : {}), ...(maxMinor !== null ? { $lte: maxMinor } : {}) } } : {}),
    ...(regex ? { $or: [{ name: regex }, { description: regex }, ...(type === 'products' ? [{ sku: regex }, { brand: regex }, { modelNumber: regex }] : [])] } : {}),
    ...(inStock && type === 'products' ? { stock: { $gt: 0 } } : {})
  };
  const [items, total] = await Promise.all([Model.find(filter).sort(sortBy).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(), Model.countDocuments(filter)]);
  return {
    items: serialize(items),
    total,
    page: safePage,
    limit: safeLimit,
    preview
  };
}

export async function getItem(type, slug) {
  if (!process.env.MONGODB_URI)
    return (type === 'services' ? seedServices : seedProducts).find(x => x.slug === slug) || null;
  await connectDB();
  const x = await (type === 'services' ? Service : Product).findOne({ slug, status: 'published' }).lean();
  return x ? serialize(x) : null;
}

export async function getReviews() {
  if (!process.env.MONGODB_URI)
    return [];
  await connectDB();
  return serialize(await Review.find({ verified: true, published: true }).sort({ createdAt: -1 }).limit(20).lean());
}
