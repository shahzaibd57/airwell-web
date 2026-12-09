import Link from './SiteLink';
import { Mail, Phone, MapPin, Clock, ArrowUpRight, Wrench, PackageCheck, MessageCircle } from 'lucide-react';
import Logo from './Logo';

export default function Footer({ settings, services = [], products = [] }) {
  const productCategories = [...new Set(products.map(product => product.category))].filter(Boolean).sort().slice(0, 5);
  const groups = [
    ['Quick Links', [['Home', '/'], ['About us', '/about'], ['Services', '/services'], ['Shop spare parts', '/products'], ['Projects', '/projects'], ['Service areas', '/service-areas'], ['FAQs', '/faq']]],
    [
      'Our Services',
      [
        ...services.map(service => [service.name, `/services/${service.slug}`]),
        ['Explore all services', '/services']
      ]
    ],
    [
      'Shop Spare Parts',
      [
        ...productCategories.map(category => [category, `/products?${new URLSearchParams({ category })}`]),
        ['Browse all spare parts', '/products']
      ]
    ]
  ];
  return <footer className="footer">
    <div className="container footer-grid">
      <div>
        <Logo settings={settings}/>
        <p>Professional air conditioning care and spare parts for homes, offices and businesses.</p>
        <Link href="/contact" className="footer-link">Request a callback <ArrowUpRight size={14}/></Link>
      </div>
      {groups.map(([title, links]) => <nav aria-label={`Footer ${title}`} key={title}>
        <h2>{title}</h2>
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      </nav>)}
      <div>
        <h2>Contact us</h2>
        {settings.address && <p><MapPin size={15}/>{settings.address}</p>}
        {settings.phone && <a href={`tel:${settings.phone}`}><Phone size={15}/>{settings.phone}</a>}
        {settings.email && <a href={`mailto:${settings.email}`}><Mail size={15}/>{settings.email}</a>}
        <p><Clock size={15}/>{settings.hours || 'Hours to be confirmed'}</p>
        {!settings.phone && !settings.email && <p>Share your AC issue, model and location through our enquiry form.</p>}
        <Link href="/contact" className="footer-link">Send an enquiry <ArrowUpRight size={14}/></Link>
        <Link href="/service-areas"><MapPin size={15}/>Check service availability</Link>
      </div>
    </div>
    <div className="container footer-support">
      <div><Wrench size={22}/><span><strong>Service visits</strong><p>Scope, quotation and visit time confirmed with you.</p></span></div>
      <div><PackageCheck size={22}/><span><strong>Find the right part</strong><p>Check your model and specifications before ordering.</p></span></div>
      <div><MessageCircle size={22}/><span><strong>Questions before booking?</strong><p><Link href="/faq">Read our booking and shopping FAQs <ArrowUpRight size={13}/></Link></p></span></div>
    </div>
    <nav className="container footer-policies" aria-label="Policies"><Link href="/terms">Terms & conditions</Link><Link href="/privacy-policy">Privacy policy</Link><Link href="/shipping-policy">Shipping policy</Link><Link href="/refund-policy">Returns & refunds</Link></nav>
    <div className="container footer-bottom">
      <span>© {new Date().getFullYear()} {settings.brand}. All rights reserved.</span>
      <span>AC care • Spare parts • Cooling solutions</span>
    </div>
  </footer>;
}
