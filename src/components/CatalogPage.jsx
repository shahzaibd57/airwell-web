import Link from './SiteLink';
import Form from 'next/form';
import { listCatalog, getSettings } from '@/server/catalog';
import { ServiceCard, ProductCard } from './Cards';
import { PageBanner, FAQ, FinalCTA } from './Sections';
import Motion from './Motion';

export default async function CatalogPage({ type, searchParams }) {
  const params = await searchParams;
  const scalar = v => typeof v === 'string' ? v : '';
  const isProduct = type === 'products';
  const q = scalar(params.q);
  const category = scalar(params.category);
  const brand = scalar(params.brand);
  const minPrice = scalar(params.minPrice);
  const maxPrice = scalar(params.maxPrice);
  const sort = scalar(params.sort) || 'newest';
  const stock = scalar(params.stock) === 'true';
  const page = Math.max(1, parseInt(scalar(params.page) || '1', 10) || 1);
  const [result, all, settings] = await Promise.all([listCatalog(type, {
    q,
    category,
    brand,
    minPrice,
    maxPrice,
    sort,
    inStock: stock,
    page,
    limit: 12
  }), listCatalog(type, { limit: 60 }), getSettings()]);
  const categories = [...new Set(all.items.map(x => x.category))].sort();
  const brands = [...new Set(all.items.map(x => x.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const href = `/${type}`;
  const linkPage = n => `${href}?${new URLSearchParams({
    q,
    category,
    brand,
    minPrice,
    maxPrice,
    sort,
    stock: String(stock),
    page: String(n)
  })}`;
  return <Motion>
    <PageBanner
      label={isProduct ? 'Spare parts' : 'Services'}
      title={isProduct ? 'Find the right AC spare parts' : 'Complete Air-Conditioning Solutions'}
      description={isProduct ? 'Browse replacement components and accessories for your cooling system.' : 'Repair, installation, maintenance and cooling care for your home or business.'}
    />
    <section className="section container catalog">
      <Form className="filters" action={href}>
        <label>Search<input name="q" placeholder={isProduct ? 'Search parts…' : 'Search services…'} defaultValue={q}/></label>
        <label>Category<select name="category" defaultValue={category}><option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        {isProduct && <>
          <label>Brand<select name="brand" defaultValue={brand}><option value="">All brands</option>{brands.map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Minimum price (PKR)<input name="minPrice" type="number" min="0" step="1" inputMode="numeric" placeholder="No minimum" defaultValue={minPrice}/></label>
          <label>Maximum price (PKR)<input name="maxPrice" type="number" min="0" step="1" inputMode="numeric" placeholder="No maximum" defaultValue={maxPrice}/></label>
        </>}
        <label>Sort<select name="sort" defaultValue={sort}><option value="newest">Default</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
        {isProduct && <label className="check-label"><input type="checkbox" name="stock" value="true" defaultChecked={stock}/> In stock only</label>}
        <button className="btn btn-primary" type="submit">Apply filters</button>
        <Link className="text-link" href={href}>Clear</Link>
      </Form>
      <p className="results-count">{result.total} {isProduct ? 'products' : 'services'}{settings.demoMode ? ' · Demo catalog' : ''}</p>
      <h2 className="sr-only">{isProduct ? 'Available spare parts' : 'Available services'}</h2>
      <div className={isProduct ? 'product-grid catalog-products' : 'service-grid'} data-stagger>
        {result.items.map(item => isProduct ? <ProductCard key={item.slug} item={item} currency={settings.currency}/> : <ServiceCard key={item.slug} item={item} currency={settings.currency} showPrice/>)}
      </div>
      {!result.items.length && <div className="empty">No matching results. <Link href={href}>Clear filters</Link></div>}
      <div className="pagination">
        {result.page > 1 && <Link className="btn btn-outline" href={linkPage(result.page - 1)}>Previous</Link>}
        <span>Page {result.page} of {Math.max(1, Math.ceil(result.total / result.limit))}</span>
        {result.page * result.limit < result.total && <Link className="btn btn-outline" href={linkPage(result.page + 1)}>Next</Link>}
      </div>
    </section>
    {!isProduct && <FAQ />}
    <FinalCTA />
  </Motion>;
}
