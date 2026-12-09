import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { getItem, getSettings, listCatalog } from '@/server/catalog';
import { formatMoney } from '@/lib/commerce';
import { PageBanner, FAQ, SectionHeading, HowItWorks, FinalCTA } from '@/components/Sections';
import { serviceFaqs } from '@/lib/catalog';
import Photo from '@/components/Photo';
import { ServiceCard } from '@/components/Cards';
import Motion from '@/components/Motion';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await getItem('services', slug);
  if (!item) return pageMetadata(`/services/${slug}`, 'Service not found', 'This service could not be found.', { noindex: true });
  return pageMetadata(`/services/${slug}`, item.name, item.shortDescription || item.description);
}

export default async function ServiceDetail({ params }) {
  const { slug } = await params;
  const [item, settings, related] = await Promise.all([getItem('services', slug), getSettings(), listCatalog('services', { limit: 4 })]);
  if (!item)
    notFound();
  return <Motion>
    <PageBanner label="Services" parentHref="/services" title={item.name} description={item.shortDescription}/>
    <section className="container section detail-grid">
      <Photo src={item.image} alt={item.name} sizes="(max-width: 800px) 100vw, 50vw"/>
      <div>
        <span className="eyebrow">{item.category}</span>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        <h3 className="price">
          {item.priceMinor == null ? 'Request a quote' : `Starting from ${formatMoney(item.priceMinor, settings.currency)}`}
        </h3>
        <p className="hint">{settings.demoMode ? 'Demo price. ' : ''}Final quotation and schedule confirmed by the team.</p>
        <div className="detail-facts"><span>Duration<strong>{item.duration || 'Confirmed after assessment'}</strong></span><span>Booking<strong>Request a visit · no upfront payment</strong></span></div>
        <Link href={`/contact?service=${item.slug}`} className="btn btn-primary">Book This Service <ArrowRight size={18}/></Link>
      </div>
    </section>
    <section className="container section inclusion-grid">
      <div>
        <h2>What's included</h2>
        {item.inclusions.map(x => <p key={x}><CheckCircle2 size={18}/>{x}</p>)}
      </div>
      <div>
        <h2>Not included unless quoted</h2>
        {item.exclusions.map(x => <p key={x}>{x}</p>)}
      </div>
    </section>
    <HowItWorks />
    <FAQ items={serviceFaqs} title="Before you book" description="A few useful answers before requesting your service visit." />
    <section className="container section">
      <SectionHeading label="More services" title="Related Services"/>
      <div className="service-grid">
        {related.items.filter(x => x.slug !== slug).slice(0, 3).map(x => <ServiceCard key={x.slug} item={x} currency={settings.currency} showPrice demoMode={settings.demoMode}/>)}
      </div>
    </section>
    <FinalCTA />
  </Motion>;
}
