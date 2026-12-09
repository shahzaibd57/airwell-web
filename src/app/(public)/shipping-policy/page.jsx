import PolicyPage from '@/components/PolicyPage';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/shipping-policy', 'Shipping Policy', 'Review delivery coverage, timing and shipping terms before ordering.');

export default function Page() {
  return <PolicyPage policyKey="shippingPolicy"/>;
}
