import Motion from "@/components/Motion";
import Hero from "@/components/home/Hero";
import FeaturedProducts from '@/components/home/FeaturedProducts';
import { HowItWorks, FinalCTA } from '@/components/Sections';
import { HomeIntroduction, ServiceCategories, HomeEnquiry, HomeTrust, HomeCoverage } from '@/components/home/HVACOverview';
import ReviewSlider from '@/components/ReviewSlider';
import { getSettings, listCatalog, getReviews } from '@/server/catalog';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/', 'Airwell Cooling Services', 'Explore air-conditioning services and shop cooling-system spare parts.');

// Preview the essentials here; complete catalogs and forms stay on their own pages.
export default async function Home() {
  const [settings, services, products, reviews] = await Promise.all([
    getSettings(),
    listCatalog('services', { limit: 60 }),
    listCatalog('products', { limit: 12 }),
    getReviews()
  ]);
  return (
    <Motion>
      <Hero />
      <HomeIntroduction brand={settings.brand}/>
      <ServiceCategories services={services.items}/>
      <HomeEnquiry settings={settings} services={services.items} preview={services.preview}/>
      <HomeTrust brand={settings.brand}/>
      <HomeCoverage settings={settings}/>
      <FeaturedProducts products={products.items} currency={settings.currency}/>
      <HowItWorks />
      {reviews.length > 0 && <section className="section container" data-reveal><ReviewSlider reviews={reviews}/></section>}
      <FinalCTA />
    </Motion>
  );
}
