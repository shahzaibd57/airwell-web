import Link from "next/link";
import { ServiceCard } from "../Cards";
import { SectionHeading } from "../Sections";

// Only published, featured services are passed here by the homepage.
export default function FeaturedServices({ services, currency = 'PKR', demoMode = false }) {
  return (
    <section className="section container services-section">
      <SectionHeading
        label="Our services"
        title="Complete Air-Conditioning Solutions"
        link="/services"
        linkLabel="View all services"
      />
      <div className="service-grid" data-stagger>
        {services.map(item => <ServiceCard key={item.slug} item={item} currency={currency} showPrice demoMode={demoMode}/>)}
      </div>
      {!services.length && <p>No featured services yet. <Link href="/services">View all services</Link>.</p>}
    </section>
  );
}
