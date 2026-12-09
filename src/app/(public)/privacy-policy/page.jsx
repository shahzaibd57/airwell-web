import PolicyPage from '@/components/PolicyPage';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/privacy-policy', 'Privacy Policy', 'Airwell privacy policy and information about handling customer enquiries.');

export default function Page() {
  return <PolicyPage policyKey="privacyPolicy"/>;
}
