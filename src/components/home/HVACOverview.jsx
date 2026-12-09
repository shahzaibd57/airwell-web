import Link from '../SiteLink';
import { ArrowRight, Check, Phone, Mail, Clock, MapPin, Building2, House, Store, ClipboardCheck, Wrench } from 'lucide-react';
import Photo from '../Photo';
import BookingForm from '../BookingForm';
import { SectionHeading } from '../Sections';
import { getBusinessReadiness } from '@/lib/business';

export function HomeIntroduction({ brand }) {
  return <section className="section container hvac-introduction" data-reveal>
    <div><span className="eyebrow">Welcome to {brand}</span><h2>A practical partner for your AC &amp; HVAC needs.</h2></div>
    <div><p>From a room that won’t cool to planned maintenance for your workplace, find the service and spare-parts support your system needs.</p><p>Explore our services, tell us about your equipment and agree on the recommended work before arranging a visit.</p><Link className="text-link" href="/about">Get to know {brand} <ArrowRight size={17}/></Link></div>
  </section>;
}

export function ServiceCategories({ services }) {
  const groups = [
    { title: 'Repair & maintenance', categories: ['Repair', 'Maintenance'], description: 'Fault diagnosis, cleaning and ongoing care for your AC.', href: '/services' },
    { title: 'AC installation', categories: ['Installation'], description: 'Plan your installation around your equipment and space.', href: '/services?category=Installation' },
    { title: 'Commercial cooling', categories: ['Commercial'], description: 'Discuss cooling needs for offices and business premises.', href: '/services?category=Commercial' }
  ].map(group => ({ ...group, items: services.filter(item => group.categories.includes(item.category)) })).filter(group => group.items.length);

  return <section className="hvac-services section"><div className="container">
    <SectionHeading label="What we do" title="The right care for your cooling system" link="/services" linkLabel="Explore all services"/>
    <div className="hvac-category-grid" data-count={groups.length} data-stagger>{groups.map((group, index) => <article className="hvac-category-card" key={group.title}>
      <Link href={group.href} className="hvac-category-image" title={`Explore ${group.title}`}><Photo src={group.items[0].image} alt={group.items[0].name} sizes="(max-width: 680px) 100vw, 33vw"/><span aria-hidden="true">0{index + 1}</span></Link>
      <div className="hvac-category-body"><h3><Link href={group.href}>{group.title}</Link></h3><p>{group.description}</p><ul>{group.items.slice(0, 3).map(item => <li key={item.slug}><Link href={`/services/${item.slug}`}><ArrowRight size={15}/>{item.name}</Link></li>)}</ul><Link className="text-link" href={group.href}>View services <ArrowRight size={16}/></Link></div>
    </article>)}</div>
    {!groups.length && <p>Our service catalog is being updated. <Link className="text-link" href="/contact">Discuss your requirements <ArrowRight size={16}/></Link></p>}
  </div></section>;
}

export function HomeEnquiry({ settings, services, preview }) {
  return <section className="container section hvac-enquiry" id="service-enquiry" data-reveal>
    <div className="hvac-contact-panel">
      <span className="eyebrow">Let’s talk cooling</span><h2>Tell us what your system needs.</h2><p>Repair, installation or a maintenance question? Share a few details and take the next step with our team.</p>
      <div className="hvac-contact-details">
        {settings.phone && <a href={`tel:${settings.phone}`}><Phone size={20}/><span><small>Talk to our team</small><strong>{settings.phone}</strong></span></a>}
        {settings.email && <a href={`mailto:${settings.email}`}><Mail size={20}/><span><small>Email us</small><strong>{settings.email}</strong></span></a>}
        {settings.address && <div><MapPin size={20}/><span><small>Find us</small><strong>{settings.address}</strong></span></div>}
        <div><Clock size={20}/><span><small>Opening hours</small><strong>{settings.hours || 'Contact us for opening hours'}</strong></span></div>
      </div>
      <div className="hvac-enquiry-note"><ClipboardCheck size={24}/><p>Your request starts a conversation. Our team confirms coverage, the quotation and your visit time before work begins.</p></div>
      <Link className="text-link" href="/contact">Contact details & full booking form <ArrowRight size={16}/></Link>
    </div>
    <BookingForm services={services} preview={preview} enabled={getBusinessReadiness(settings).bookingsReady} compact currency={settings.currency}/>
  </section>;
}

export function HomeTrust({ brand }) {
  return <section className="section hvac-trust"><div className="container hvac-trust-grid">
    <div className="hvac-trust-photo" data-reveal><Photo src="/images/replacement.jpg" alt="Technician replacing a motor inside an air conditioner" sizes="(max-width: 800px) 100vw, 45vw"/><div><Wrench size={27}/><span>Thoughtful service.<strong>From assessment to follow-up.</strong></span></div></div>
    <div data-reveal><span className="eyebrow">The {brand} approach</span><h2>Cooling care, without the guesswork.</h2><p>Understand your options before you commit to a repair, installation or replacement part.</p>
      <ul className="hvac-checklist">{['Discuss the issue and your equipment first', 'Confirm the work and quotation before starting', 'Check part compatibility before purchasing', 'Agree on availability and a suitable visit time'].map(text => <li key={text}><Check size={18}/>{text}</li>)}</ul>
      <Link className="btn btn-primary" href="/about">More about our approach <ArrowRight size={17}/></Link>
    </div>
  </div></section>;
}

export function HomeCoverage({ settings }) {
  return <section className="section hvac-coverage"><div className="container">
    <div className="hvac-coverage-heading" data-reveal><div><span className="eyebrow">Spaces we support</span><h2>For your home.<br/>For your workplace.</h2></div><div><p>Different spaces have different cooling needs. Tell us about your property, equipment and location so we can discuss the right service.</p><Link className="btn btn-light-outline" href="/service-areas">Check service coverage <ArrowRight size={17}/></Link></div></div>
    <div className="hvac-spaces-grid" data-stagger>{[[House, 'Homes & apartments', 'Cooling care for everyday comfort.', '/services'], [Building2, 'Offices & workspaces', 'Discuss maintenance and cooling-system requirements.', '/services?category=Commercial'], [Store, 'Shops & business premises', 'Request an assessment around your business needs.', '/contact']].map(([Icon, title, text, href]) => <Link key={title} href={href}><Icon size={32}/><h3>{title}</h3><p>{text}</p><span>Explore options <ArrowRight size={15}/></span></Link>)}</div>
    <div className="hvac-coverage-locations" data-reveal><MapPin size={19}/>{settings.areas.length ? <p>Service areas: {settings.areas.slice(0, 8).join(' · ')}{settings.areas.length > 8 ? ' · More locations on our coverage page' : ''}</p> : <p>Not sure whether we cover your area? Share your location before booking a visit or ordering parts.</p>}</div>
  </div></section>;
}
