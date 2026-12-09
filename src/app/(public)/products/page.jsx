import CatalogPage from '@/components/CatalogPage';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/products', 'Spare Parts', 'Browse AC spare parts by category, brand, price and availability.');

export default function Page(props) {
  return <CatalogPage type="products" searchParams={props.searchParams}/>;
}
