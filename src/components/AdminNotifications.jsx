"use client";

import { useCallback, useEffect, useState } from 'react';
import { Mail, RefreshCw, Send } from 'lucide-react';
import { api } from '@/lib/client';

export default function AdminNotifications() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const reload = useCallback(async () => {
    try {
      setError('');
      setData(await api('/api/admin/notifications'));
    } catch (error) {
      setError(error.message);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  async function sendPending() {
    setBusy(true);
    setMessage('');
    try {
      const result = await api('/api/admin/notifications', { method: 'POST', body: {} });
      setMessage(result.configured
        ? `${result.sent} accepted by Resend; ${result.retrying} scheduled to retry; ${result.failed} failed.`
        : 'Complete the email environment settings first.');
      await reload();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="admin-heading"><div><span className="eyebrow">Customer communication</span><h1>Email notifications</h1><p>Track booking and order emails separately from the requests themselves.</p></div><Mail size={32}/></div>
    {error && <p className="error" role="alert">{error}</p>}
    {data && <section className="admin-panel">
      <h2>{data.configured ? 'Email configuration ready' : 'Email setup is incomplete'}</h2>
      <p>{data.testMode ? 'Local test mode: every email goes to NOTIFICATION_EMAIL, including customer acknowledgements.' : 'Live mode: customer acknowledgements go to the customer email supplied with the request.'}</p>
      {data.problems.length > 0 && <p className="error">Check: {data.problems.join(', ')}</p>}
      <p className="hint">Pending: {data.counts.pending || 0} · Processing: {data.counts.processing || 0} · Accepted by Resend: {data.counts.sent || 0} · Failed: {data.counts.failed || 0}</p>
      <p className="hint">“Sent” means Resend accepted the message, not that it reached the inbox. Check Resend logs and spam folders for delivery status.</p>
      <div className="button-row notification-actions"><button type="button" className="btn btn-primary" disabled={busy || !data.configured} onClick={sendPending}><Send size={17}/>{busy ? 'Processing…' : 'Process pending emails'}</button><button type="button" className="btn btn-outline" disabled={busy} onClick={reload}><RefreshCw size={17}/>Refresh</button></div>
      {message && <p className="notice" role="status">{message}</p>}
    </section>}
    <section className="admin-panel"><h2>Recent emails</h2>
      {!data ? <p>Loading emails…</p> : <>
        <div className="table-scroll"><table><thead><tr><th>Reference</th><th>Audience</th><th>Recipient</th><th>Status</th><th>Attempts</th><th>Details</th></tr></thead><tbody>{data.items.map(item => <tr key={item._id}><td className="mono">{item.reference}</td><td>{item.audience}{item.testMode ? ' (test)' : ''}</td><td>{item.recipient}</td><td><span className="status-pill">{item.status}</span></td><td>{item.attempts}</td><td>{item.lastError || item.subject}</td></tr>)}</tbody></table></div>
        {!data.items.length && <p>No emails queued yet. New bookings and orders will appear here.</p>}
      </>}
    </section>
  </>;
}
