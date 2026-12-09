import { PageBanner } from '@/components/Sections';
import CartPage from '@/components/Cart';
import { getSettings } from '@/server/catalog';
import CheckoutSteps from '@/components/CheckoutSteps';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/cart', 'Shopping Cart', 'Review your selected spare parts.', { noindex: true });

export default async function Page() {
  const settings = await getSettings();
  return <>
    <PageBanner
      label="Cart"
      title="Your shopping cart"
      description="Review your spare parts before checkout."
    />
    <div className="container section">
      <CheckoutSteps current={1}/>
      <CartPage currency={settings.currency} preview={!process.env.MONGODB_URI}/>
    </div>
  </>;
}
