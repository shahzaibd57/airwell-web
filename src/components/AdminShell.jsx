"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, LayoutDashboard, Wrench, Package, Tags, CalendarDays, ShoppingBag, MessageSquare, Settings, ClipboardList, LogOut, ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import { api } from '@/lib/client';
import { useState } from 'react';
const links = [
  ['Home page', '/', Home],
  ['Dashboard', '/admin', LayoutDashboard],
  ['Services', '/admin/services', Wrench],
  ['Products', '/admin/products', Package],
  ['Categories', '/admin/categories', Tags],
  ['Bookings', '/admin/leads', CalendarDays],
  ['Orders', '/admin/orders', ShoppingBag],
  ['Reviews', '/admin/reviews', MessageSquare],
  ['Emails', '/admin/notifications', Mail],
  ['Settings', '/admin/settings', Settings],
  ['Account & security', '/admin/account', ShieldCheck],
  ['Audit log', '/admin/audit', ClipboardList]
];

export default function AdminShell({ email, children }) {
  const path = usePathname();
  const router = useRouter();
  const [error, setError] = useState('');
  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
      router.replace('/admin/login');
      router.refresh();
    }
catch (e) {
      setError(e.message);
    }
  }
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Logo />
      <span className="admin-nav-label">WORKSPACE</span>
      <nav aria-label="Admin navigation">
        {links.map(([label, href, Icon]) => <Link className={path === href ? 'selected' : ''} href={href} key={href}>
          <Icon size={19}/>
          {label}
        </Link>)}
      </nav>
      <Link className="admin-external" href="/" target="_blank"><ExternalLink size={17}/> View website</Link>
    </aside>
    <div className="admin-main">
      <header className="admin-top">
        <div><strong>Airwell management</strong><small>{email}</small></div>
        <div className="button-row">
          <Link className="btn btn-outline" href="/"><Home size={17}/> Home page</Link>
          <button className="btn btn-outline" onClick={logout}><LogOut size={17}/> Sign out</button>
        </div>
      </header>
      {error && <p className="error">{error}</p>}
      <main className="admin-content">{children}</main>
    </div>
  </div>;
}
