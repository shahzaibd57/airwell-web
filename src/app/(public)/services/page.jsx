import CatalogPage from '@/components/CatalogPage';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/services', 'Services', 'Explore air-conditioning repair, installation, maintenance and cleaning services.');

export default function Page(props) {
  return <CatalogPage type="services" searchParams={props.searchParams}/>;
}
