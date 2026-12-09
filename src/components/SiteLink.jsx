"use client";

import Link from 'next/link';
import { isCurrentPage } from '@/lib/navigation';

export default function SiteLink({ href, onNavigate, ...props }) {
  return <Link {...props} href={href} onNavigate={event => {
    onNavigate?.(event);
    if (isCurrentPage(href, window.location.href)) {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    }
  }}/>;
}
