import Link from 'next/link';
import { PageBanner, FAQ, FinalCTA } from '@/components/Sections';
import { serviceFaqs, purchaseFaqs } from '@/lib/catalog';
import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/faq', 'Frequently Asked Questions', 'Answers to common air-conditioning service, spare-parts and ordering questions.');

export default function Page() {
  return <>
    <PageBanner
      label="FAQ"
      title="Frequently Asked Questions"
      description="Find answers about Airwell services."
    />
    <div className="container faq-topics"><a className="btn btn-outline" href="#service-questions">Service & booking</a><a className="btn btn-outline" href="#purchase-questions">Shopping & delivery</a><Link className="text-link" href="/contact">Still need help? Contact us</Link></div>
    <div id="service-questions" data-page-reveal><FAQ items={serviceFaqs} title="Services & booking" description="Planning a repair, installation or maintenance visit? Start here." /></div>
    <div id="purchase-questions" data-page-reveal><FAQ items={purchaseFaqs} title="Shopping & delivery" description="Find the right part and understand what happens after you order." /></div>
    <FinalCTA />
  </>;
}
