"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, ShoppingBag, Package, Wrench, Wallet } from 'lucide-react';
import { api } from '@/lib/client';
import { formatMoney } from '@/lib/commerce';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const ctrl = new AbortController();
    api('/api/admin/dashboard', { signal: ctrl.signal }).then(setData).catch(e => {
      if (e.name !== 'AbortError')
        setError(e.message);
    });
    return () => ctrl.abort();
  }, []);
  const metrics = data ? [
    [CalendarDays, 'New bookings', data.newLeads, '/admin/leads'],
    [ShoppingBag, 'Pending orders', data.pendingOrders, '/admin/orders'],
    [Wrench, 'Published services', data.services, '/admin/services'],
    [Package, 'Low-stock products', data.lowStock, '/admin/products'],
    [Wallet, 'COD collected', formatMoney(data.paidRevenueMinor), '/admin/orders']
  ] : [];
  return <>
    <div className="admin-heading">
      <div>
        <span className="eyebrow">Overview</span>
        <h1>Dashboard</h1>
        <p>Live totals from your MongoDB database.</p>
      </div>
    </div>
    {error ? <p className="error">{error}</p> : !data ? <p>Loading dashboard…</p> : <>
      <div className="metric-grid">
        {metrics.map(([Icon, label, value, href]) => <Link className="metric-card" href={href} key={label}>
          <Icon size={24}/>
          <span>{label}</span>
          <strong>{value}</strong>
        </Link>)}
      </div>
      <section className="admin-panel">
        <h2>Recent service requests</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Reference</th><th>Service</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {data.recent.map(x => <tr key={x._id}>
                <td className="mono">{x.reference.slice(0, 14)}…</td>
                <td>{x.serviceName}</td>
                <td><span className="status-pill">{x.status}</span></td>
                <td>{new Date(x.createdAt).toLocaleDateString()}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
        {!data.recent.length && <p className="hint">No booking requests yet.</p>}
        <Link href="/admin/leads" className="text-link">Manage bookings →</Link>
      </section>
    </>}
  </>;
}
