"use client";

import { usePathname } from 'next/navigation';
import { Phone, CalendarDays } from 'lucide-react';
import Link from './SiteLink';
import { getCallLink } from '@/lib/phone';

export default function MobileActions({ phone }) {
  const pathname = usePathname();
  const callLink = getCallLink(phone);
  // Do not distract customers or cover controls during purchasing.
  const isPurchasePage = pathname === '/cart' || pathname === '/checkout' || pathname.startsWith('/order-success/');
  if (isPurchasePage) return null;
  const bookingLink = pathname === '/contact' ? '#booking-form' : '/contact#booking-form';

  return <nav className="mobile-actions" aria-label="Quick contact" data-has-phone={Boolean(callLink)}>
    {callLink && <a className="btn btn-outline" href={callLink}><Phone size={19}/>Call</a>}
    <Link className="btn btn-primary" href={bookingLink}><CalendarDays size={19}/>Book Service</Link>
  </nav>;
}
