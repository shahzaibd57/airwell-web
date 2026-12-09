import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Wrench, Settings, Wind, Droplets, Building2, Snowflake } from 'lucide-react';
import Photo from './Photo';
import { AddToCart } from './Cart';
import { formatMoney } from '@/lib/commerce';
const icons = {
  'ac-repair': Wrench,
  'ac-installation': Snowflake,
  'ac-maintenance': Settings,
  'ac-cleaning': Wind,
  'ac-gas-refilling': Droplets,
  'commercial-hvac': Building2
};

export function ServiceCard({ item, currency = 'PKR', showPrice = false, demoMode = false }) {
  const Icon = icons[item.slug] || Wrench;
  return <article className="service-card">
    <Link href={`/services/${item.slug}`} tabIndex={-1} aria-hidden="true">
      <Photo src={item.image} alt={item.name}/>
    </Link>
    <div className="service-body">
      <Icon size={29} strokeWidth={1.6}/>
      <div>
        <h3><Link href={`/services/${item.slug}`}>{item.name}</Link></h3>
        <p>{item.shortDescription}</p>
        {showPrice && <>
          <small className="price">{item.priceMinor == null ? 'Request a quote' : `From ${formatMoney(item.priceMinor, currency)}`}</small>
          <small className="hint">{demoMode ? 'Sample price · ' : ''}Visit subject to confirmation</small>
        </>}
      </div>
      <Link className="round-arrow" href={`/services/${item.slug}`} aria-label={`View ${item.name}`}>
        <ArrowRight size={18}/>
      </Link>
    </div>
  </article>;
}

export function ProductCard({ item, currency = 'PKR', showPrice = true }) {
  return <article className="product-card">
    <Link href={`/products/${item.slug}`}>
      <Photo src={item.image} alt={item.name} sizes="(max-width: 700px) 50vw, 20vw"/>
    </Link>
    <div className="product-body">
      <h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3>
      {showPrice ? <>
        <span className={item.stock > 0 ? 'stock' : 'stock stock-unavailable'}>
          {item.stock > 0 ? 'In stock' : 'Out of stock'}
        </span>
        <p className="price">{formatMoney(item.priceMinor, currency)}</p>
        <AddToCart item={item} currency={currency}/>
      </> : <Link className="text-link" href={`/products/${item.slug}`}>View product <ArrowUpRight size={14}/></Link>}
    </div>
  </article>;
}
