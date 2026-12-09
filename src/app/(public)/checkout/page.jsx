import Checkout from '@/components/Checkout';
import { PageBanner } from '@/components/Sections';
import CheckoutSteps from '@/components/CheckoutSteps';
import { getEmailConfiguration } from '@/lib/email-config';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/checkout', 'Guest Checkout', 'Enter delivery details for your cash-on-delivery order.', { noindex: true });

export default function Page() {
  const emailConfig = getEmailConfiguration();
  return <>
    <PageBanner
      label="Checkout"
      title="Secure guest checkout"
      description="No account required. Confirm your delivery details."
    />
    <section className="container section">
      <CheckoutSteps current={2}/>
      <Checkout preview={!process.env.MONGODB_URI} emailTestMode={emailConfig.ready && emailConfig.testMode}/>
    </section>
  </>;
}
