import PolicyPage from '@/components/PolicyPage';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/refund-policy', 'Returns & Refunds', 'Review the published returns and refunds policy before ordering.');

export default function Page() {
  return <PolicyPage policyKey="refundPolicy"/>;
}
