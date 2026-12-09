import Link from './SiteLink';
import { ArrowRight, ShieldCheck, Wrench, PackageCheck, Headphones, ClipboardList, CalendarCheck, MapPin, CheckCircle2, Snowflake, Building2, Wind, Settings } from 'lucide-react';
import { faqs } from '@/lib/catalog';
import Photo from './Photo';

export function SectionHeading({ label, title, link, linkLabel }) {
  return <div className="section-heading"><div><span className="eyebrow">{label}</span><h2>{title}</h2></div>{link && <Link className="text-link" href={link}>{linkLabel} <ArrowRight size={17}/></Link>}</div>;
}
export const benefits = [
  {
    Icon: Wrench,
    title: 'Preventive Maintenance',
    text: 'Keep your AC operating efficiently.'
  },
  {
    Icon: ShieldCheck,
    title: 'Quality Workmanship',
    text: 'Careful inspection and service.'
  },
  {
    Icon: ClipboardList,
    title: 'Transparent Quotations',
    text: 'Confirm scope and price before work.'
  },
  { Icon: Headphones, title: 'Responsive Support', text: 'Easy enquiries and follow-up.' }
];

export function BenefitList() {
  return <div className="benefit-grid">{benefits.map(({ Icon, title, text }) => <div key={title}><Icon size={27} strokeWidth={1.6}/><h3>{title}</h3><p>{text}</p></div>)}</div>;
}

export function AboutBlock({ brand = 'Airwell' } = {}) {
  return <section className="section container about-grid" data-reveal><Photo src="/images/about.jpg" alt="Technician assessing the pressure of an outdoor AC unit" sizes="(max-width: 800px) 100vw, 45vw"/><div className="about-text"><span className="eyebrow">About our company</span><h2>Your Trusted AC Service Partner for Homes, Offices &amp; Businesses</h2><p>{brand} brings air conditioning care and spare parts together. From fault diagnosis and installation to planned maintenance, filter cleaning and refrigerant checks, we help you keep your space comfortable.</p><BenefitList /><Link href="/about" className="text-link">Learn more about us <ArrowRight size={17}/></Link></div></section>;
}

export function WhyChoose() {
  const features = [
    [Headphones, 'Easy Enquiries', 'Send a request online.'],
    [Wrench, 'AC Service', 'Repair and installation support.'],
    [Settings, 'Planned Maintenance', 'Preventive cooling-system care.'],
    [PackageCheck, 'Spare Parts', 'A catalog of replacement parts.'],
    [Building2, 'Home & Business', 'Solutions for different spaces.']
  ];
  return <section className="section container why-section" data-reveal><SectionHeading label="Why choose Airwell" title="Cooling care made simple"/><div className="why-grid" data-stagger>{features.map(([Icon, title, text]) => <div key={title}><Icon size={30} strokeWidth={1.6}/><span><h3>{title}</h3><p>{text}</p></span></div>)}</div></section>;
}

export function HowItWorks() {
  const steps = [
    [ClipboardList, 'Choose a Service', 'Select the AC service that fits your needs.'],
    [CalendarCheck, 'Request a Visit', 'Share your name, phone and preferred date.'],
    [Headphones, 'Confirm with Our Team', 'We contact you to confirm the scope and quote.'],
    [CheckCircle2, 'Service & Follow-up', 'Arrange the work and receive updates.']
  ];
  return <section className="section container process" data-reveal><SectionHeading label="How it works" title="Get Your AC Serviced in 4 Simple Steps"/><div className="steps" data-stagger>{steps.map(([Icon, title, text], i) => <div key={title}><span className="step-icon"><Icon size={29}/></span><div><h3>{i + 1}. {title}</h3><p>{text}</p></div>{i < 3 && <ArrowRight className="step-arrow" size={18}/>}</div>)}</div></section>;
}

export function Coverage({ settings }) {
  return <section className="coverage"><span className="eyebrow">Service coverage</span><h2>Our Service Areas</h2><p>Ask our team whether AC services and spare-parts delivery are available in your area.</p><div className="coverage-grid"><div>{settings.areas.length ? <ul className="area-list">{settings.areas.map(a => <li key={a}><MapPin size={15}/>{a}</li>)}</ul> : <p className="hint">Service locations will be listed after confirmation.</p>}<Link className="text-link" href="/service-areas">Check availability <ArrowRight size={15}/></Link></div><div className="map-art" aria-hidden="true"><svg viewBox="0 0 280 180"><rect width="280" height="180" fill="#e8f3f9"/><path d="M0 29L280 133M0 85L280 29M0 145L280 68M42 0L128 180M116 0L206 180M218 0L269 180M0 49L220 180" stroke="#fff" strokeWidth="12" fill="none"/><circle cx="140" cy="87" r="48" fill="#006db7" opacity=".14"/><circle cx="140" cy="87" r="30" fill="#006db7" opacity=".18"/><path d="M140 51a19 19 0 0 1 19 19c0 18-19 36-19 36s-19-18-19-36a19 19 0 0 1 19-19z" fill="#006db7"/><circle cx="140" cy="70" r="7" fill="#fff"/></svg></div></div></section>;
}

export function FAQ({ items = faqs, title = 'Frequently Asked Questions', description = 'Answers to common questions about our services and shop.' }) {
  return <section className="section container faq-section" data-reveal><div><span className="eyebrow">FAQ</span><h2>{title}</h2><p>{description}</p></div><div className="faq-list">{items.map(([question, answer], i) => <details key={question} open={i === 0 ? true : undefined}><summary>{question}<span /></summary><p>{answer}</p></details>)}</div></section>;
}

export function FinalCTA() {
  return <section className="container section cta-wrap" data-reveal><div className="final-cta"><div><h2>Keep Your Space Cool, Comfortable &amp; Efficient</h2><p>Request AC service or find the spare parts you need.</p><div className="button-row"><Link className="btn btn-primary" href="/contact">Book a Service Now <ArrowRight size={18}/></Link><Link className="btn btn-light-outline" href="/products">Browse spare parts</Link></div></div></div></section>;
}

export function PageBanner({ label, title, description, parentHref }) {
  return <section className="page-banner"><div className="container"><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span>{parentHref ? <><Link href={parentHref}>{label}</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></> : <span aria-current="page">{label}</span>}</nav><h1>{title}</h1><p>{description}</p></div></section>;
}
