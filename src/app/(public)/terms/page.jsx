import PolicyPage from '@/components/PolicyPage';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/terms', 'Terms & Conditions', 'Review the published terms and conditions before requesting a service or ordering.');

export default function Page() {
  return <PolicyPage policyKey="termsPolicy"/>;
}
