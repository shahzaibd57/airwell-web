"use client";
import Link from './SiteLink';
import { usePathname } from 'next/navigation';
import { Phone, Mail, Clock, CalendarDays, ShoppingCart, ArrowUpRight } from 'lucide-react';
import Logo from './Logo';
import { useCart } from '@/store/cart';
const nav = [
  ['Home', '/'],
  ['About', '/about'],
  ['Services', '/services'],
  ['Shop', '/products'],
  ['Service Areas', '/service-areas'],
  ['FAQ', '/faq'],
  ['Contact', '/contact']
];

export default function Header({ settings }) {
  const path = usePathname();
  const count = useCart(s => s.items.reduce((n, i) => n + i.qty, 0));
  return <>
    <a className="skip" href="#main-content">Skip to content</a>
    <div className="topbar">
      <div className="container topbar-inner">
        <div className="top-contact">
          {settings.phone && <a href={`tel:${settings.phone}`}><Phone size={13}/>{settings.phone}</a>}
          {settings.email && <a href={`mailto:${settings.email}`}><Mail size={13}/>{settings.email}</a>}
          <span>
            <Clock size={13}/>
            {settings.hours || 'Contact us for opening hours'}
          </span>
        </div>
        <Link href="/contact" className="top-action">Request a service <ArrowUpRight size={12}/></Link>
      </div>
    </div>
    <header className="header">
      <div className="container nav-inner">
        <Logo settings={settings}/>
        <nav id="main-navigation" aria-label="Main navigation" className="nav-links">
          {nav.map(([label, href]) => <Link
            key={href}
            href={href}
            prefetch={true}
            aria-current={path === href ? 'page' : undefined}
            className={path === href || (href !== '/' && path.startsWith(href + '/')) ? 'active' : ''}
          >
            {label}
          </Link>)}
        </nav>
        <div className="nav-actions">
          <Link className="cart-link" href="/cart" aria-label={`Shopping cart, ${count} items`}>
            <ShoppingCart size={23}/>
            <span>{count}</span>
          </Link>
          <Link className="btn btn-primary nav-book" href="/contact"><CalendarDays size={17}/> Book Service</Link>
        </div>
      </div>
    </header>
  </>;
}
