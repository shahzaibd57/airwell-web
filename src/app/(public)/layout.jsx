import { getSettings, listCatalog } from '@/server/catalog';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CartInitializer } from '@/components/Cart';
import PageTransition from '@/components/PageTransition';
import MobileActions from '@/components/MobileActions';
import DeliveryFeedback from '@/components/DeliveryFeedback';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import '../public.css';
export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }) {
  const [settings, services, products, deliveryAnimation] = await Promise.all([
    getSettings(),
    listCatalog('services', { limit: 6 }),
    listCatalog('products', { limit: 60 }),
    readFile(join(process.cwd(), 'public', 'delivery-order-animation.html'), 'utf8')
  ]);
  return <div className="public-site">
    <CartInitializer />
    <DeliveryFeedback animation={deliveryAnimation}/>
    <Header settings={{
      brand: settings.brand,
      tagline: settings.tagline,
      phone: settings.phone,
      email: settings.email,
      hours: settings.hours
    }}/>
    <main id="main-content">
      {settings.demoMode && <div className="demo-banner">Design preview • Business details, prices and availability are sample data.</div>}
      <PageTransition>{children}</PageTransition>
    </main>
    <Footer settings={settings} services={services.items} products={products.items}/>
    <MobileActions phone={settings.phone}/>
  </div>;
}
