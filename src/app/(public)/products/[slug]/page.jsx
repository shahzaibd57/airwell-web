import { notFound } from 'next/navigation';
import { getItem, getSettings, listCatalog } from '@/server/catalog';
import { formatMoney } from '@/lib/commerce';
import { PageBanner, SectionHeading } from '@/components/Sections';
import ProductGallery from '@/components/ProductGallery';
import { AddToCart } from '@/components/Cart';
import { ProductCard } from '@/components/Cards';
import Link from 'next/link';
import { PackageCheck, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await getItem('products', slug);
  if (!item) return pageMetadata(`/products/${slug}`, 'Product not found', 'This product could not be found.', { noindex: true });
  return pageMetadata(`/products/${slug}`, item.name, item.description || item.compatibility);
}

export default async function ProductDetail({ params }) {
  const { slug } = await params;
  const [item, settings, related] = await Promise.all([getItem('products', slug), getSettings(), listCatalog('products', { limit: 5 })]);
  if (!item)
    notFound();
  const deliveryAreas = Array.isArray(settings.deliveryAreas) ? settings.deliveryAreas : [];
  const specifications = Array.isArray(item.technicalSpecifications) ? item.technicalSpecifications : [];
  const warranty = item.warranty || 'Product-specific warranty terms have not been supplied. Ask for written confirmation before purchase.';
  const returnConditions = item.returnConditions || 'Product-specific return terms have not been supplied. Review the approved returns policy and confirm conditions before ordering.';
  const deliveryCoverage = item.deliveryCoverage || (deliveryAreas.length ? deliveryAreas.join(', ') : 'Coverage has not been confirmed for this product. Contact us with your area.');
  const deliveryEstimate = item.deliveryEstimate || settings.deliveryEstimate || 'Delivery timing has not been confirmed for this product.';
  return <>
    <PageBanner
      label="Spare parts"
      parentHref="/products"
      title={item.name}
      description="Replacement parts for your cooling system."
    />
    <section className="section container detail-grid product-detail">
      <ProductGallery item={item}/>
      <div>
        <span className="eyebrow">{item.category}</span>
        <h2>{item.name}</h2>
        <p className="hint">SKU: {item.sku} · Brand: {item.brand || 'Confirm with our team'}{item.modelNumber ? ` · Model: ${item.modelNumber}` : ''}</p>
        <h3 className="price">
          {formatMoney(item.priceMinor, settings.currency)}
        </h3>
        <p className="stock">
          {item.stock > 0 ? `${item.stock} available` : 'Out of stock'}
          {settings.demoMode ? ' · Demo inventory' : ''}
        </p>
        <p>{item.description}</p>
        <p className="product-compatibility"><strong>Compatibility:</strong> {item.compatibility || 'Confirm the exact AC model and part number with our team before purchase.'}</p>
        <AddToCart item={item} large/>
        <p className="hint">Prices and stock are checked by the server at checkout.</p>
        <div className="product-assurances"><span><PackageCheck size={18}/>Check compatibility</span><span><Truck size={18}/>Delivery at checkout</span><span><ShieldCheck size={18}/>Guest checkout</span></div>
      </div>
    </section>
    <section className="container section product-information">
        <div className="panel">
          <span className="eyebrow">Know your part</span><h2>Product details</h2>
          <dl className="spec-list">
            <div><dt>SKU</dt><dd>{item.sku}</dd></div>
            <div><dt>Model / part no.</dt><dd>{item.modelNumber || 'Not provided'}</dd></div>
            <div><dt>Category</dt><dd>{item.category}</dd></div>
            <div><dt>Brand</dt><dd>{item.brand || 'Not provided'}</dd></div>
            <div><dt>Compatibility</dt><dd>{item.compatibility || 'Confirm your AC model before purchase.'}</dd></div>
            {specifications.map((spec, index) => {
              const [label, ...value] = spec.split(':');
              return <div key={`${spec}-${index}`}><dt>{value.length ? label : `Specification ${index + 1}`}</dt><dd>{value.length ? value.join(':').trim() : spec}</dd></div>;
            })}
          </dl>
        <p className="hint">Match the part number and specifications with your existing equipment. Product imagery is illustrative until approved by the business.</p>
      </div>
      <div className="purchase-guidance">
        <div><Truck size={25}/><h3>Delivery & payment</h3><p><strong>Coverage:</strong> {deliveryCoverage}</p><p><strong>Estimated timing:</strong> {deliveryEstimate}</p><p>Shipping charges are confirmed at checkout; cash on delivery is the current payment option.</p><Link className="text-link" href="/shipping-policy">Shipping policy <ArrowRight size={15}/></Link></div>
        <div><ShieldCheck size={25}/><h3>Warranty & returns</h3><p><strong>Warranty:</strong> {warranty}</p><p><strong>Returns:</strong> {returnConditions}</p><Link className="text-link" href="/refund-policy">Return policy <ArrowRight size={15}/></Link></div>
        <div className="compatibility-help"><h3>Not sure this is the right part?</h3><p>We’ll include this product name and SKU in your enquiry so the team can check it against your AC model.</p><Link className="btn btn-outline" href={`/contact?product=${encodeURIComponent(item.slug)}`}>Ask about compatibility <ArrowRight size={15}/></Link></div>
      </div>
    </section>
    <section className="section container">
      <SectionHeading label="Spare parts" title="Explore related products"/>
      <div className="product-grid catalog-products">
        {related.items.filter(x => x.slug !== slug).slice(0, 4).map(x => <ProductCard key={x.slug} item={x} currency={settings.currency}/>)}
      </div>
    </section>
  </>;
}
