import { getSettings } from '@/server/catalog';
import { PageBanner, Coverage, FinalCTA } from '@/components/Sections';
import Link from 'next/link';
import { Wrench, PackageCheck, MapPin } from 'lucide-react';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/service-areas', 'Service Areas', 'Ask about air-conditioning service and spare-parts delivery availability in your area.');

export default async function Page() {
  const settings = await getSettings();
  return <>
    <PageBanner
      label="Coverage"
      title="Our service coverage"
      description="Ask about available AC services and spare-parts delivery near you."
    />
    <div className="container section" data-page-reveal><Coverage settings={settings}/></div>
    <section className="container section support-grid" data-page-reveal>
      {[[Wrench, 'For a service visit', 'Share your area, AC type and the issue you are experiencing so we can discuss service availability.'], [PackageCheck, 'For spare-parts delivery', 'Delivery coverage may differ from technician coverage. Confirm your location and the part you need.'], [MapPin, 'Outside a listed area?', 'Ask before booking or ordering. Our team can confirm whether your location can be supported.']].map(([Icon, title, text]) => <article className="support-card" key={title}><Icon size={28}/><h2>{title}</h2><p>{text}</p><Link className="text-link" href="/contact">Check availability</Link></article>)}
    </section>
    <FinalCTA />
  </>;
}
