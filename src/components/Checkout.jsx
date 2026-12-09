"use client";
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/store/cart';
import { api } from '@/lib/client';
import { formatMoney } from '@/lib/commerce';
import { ArrowRight } from 'lucide-react';
import { showDeliveryFeedback } from './DeliveryFeedback';

export default function Checkout({ preview = false, emailTestMode = false }) {
  const { items, hydrated, clear } = useCart();
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const request = useRef(null);
  const payload = JSON.stringify(items.map(({ slug, qty }) => ({ slug, qty })));
  useEffect(() => {
    if (!hydrated || preview || payload === '[]')
      return;
    const ctrl = new AbortController();
    setQuote(null);
    api('/api/cart/validate', { method: 'POST', body: { items: JSON.parse(payload) }, signal: ctrl.signal }).then(setQuote).catch(e => {
      if (e.name !== 'AbortError')
        setError(e.message);
    });
    return () => ctrl.abort();
  }, [hydrated, preview, payload]);
  async function submit(e) {
    e.preventDefault();
    if (busy || !quote)
      return;
    const buttonRect = e.nativeEvent.submitter?.getBoundingClientRect();
    const origin = buttonRect ? { x: buttonRect.left + buttonRect.width / 2, y: buttonRect.top + buttonRect.height / 2 } : null;
    const form = new FormData(e.currentTarget);
    const customer = Object.fromEntries([...form.entries()].filter(([k]) => k !== 'acceptPolicy'));
    const draft = {
      customer,
      items: JSON.parse(payload),
      paymentMethod: 'cod',
      acceptPolicy: form.get('acceptPolicy') === 'on'
    };
    setBusy(true);
    setError('');
    try {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(draft)));
      const fingerprint = Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
      let prior = request.current;
      try {
        prior = JSON.parse(sessionStorage.getItem('airwell-checkout-attempt') || 'null') || prior;
      }
    catch { }
      const attempt = prior?.fingerprint === fingerprint ? prior : { fingerprint, key: crypto.randomUUID() };
      request.current = attempt;
      try {
        sessionStorage.setItem('airwell-checkout-attempt', JSON.stringify(attempt));
      }
    catch { }
      const result = await api('/api/checkout', { method: 'POST', body: { ...draft, idempotencyKey: attempt.key } });
      try {
        sessionStorage.removeItem('airwell-checkout-attempt');
      }
    catch { }
      clear();
      showDeliveryFeedback('Your order has been placed', 'request', origin);
      router.replace(`/order-success/${result.reference}`);
    }
catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  if (!hydrated)
    return <p>Loading cart…</p>;
  if (!items.length)
    return <div className="empty">Your cart is empty. <Link href="/products">Browse spare parts</Link></div>;
  return <div className="checkout-layout">
    <form className="panel form-stack" onSubmit={submit}>
      <h2>Delivery details</h2>
      <div className="form-grid">
        <label>Full name<input name="name" required maxLength={120} autoComplete="name"/></label>
        <label>Phone number<input name="phone" type="tel" required autoComplete="tel"/></label>
        <label className="span-2">Email for order confirmation (optional)
          <input name="email" type="email" maxLength={254} autoComplete="email" placeholder="you@example.com" aria-describedby="checkout-email-help"/>
          <small className="hint" id="checkout-email-help">Add an email address to request an order confirmation. You can still order without one, but no customer confirmation email will be sent.</small>
        </label>
        {emailTestMode && <p className="notice span-2">Local email test mode: all notifications go to the configured test inbox, not to customer addresses.</p>}
        <label>City<input name="city" required autoComplete="address-level2"/></label>
        <label className="span-2">Delivery address<textarea name="address" required maxLength={500} autoComplete="street-address"/></label>
        <label>Postal code<input name="postalCode" autoComplete="postal-code"/></label>
        <label>Delivery instructions<input name="instructions" maxLength={500}/></label>
      </div>
      <h3>Payment method</h3>
      <div className="payment-choice"><input type="radio" aria-label="Cash on delivery" checked readOnly/> Cash on delivery <small>Pay when your order is delivered.</small></div>
      <label className="check-label"><input name="acceptPolicy" type="checkbox" required/><span>I accept the <Link href="/terms" target="_blank" rel="noopener noreferrer">terms</Link> and <Link href="/refund-policy" target="_blank" rel="noopener noreferrer">return policy</Link>.</span></label>
      {preview && <p className="hint">Connect MongoDB to enable checkout.</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={!quote || busy || preview} className="btn btn-primary" type="submit">{busy ? 'Placing order…' : 'Place order'} <ArrowRight size={18}/></button>
    </form>
    <aside className="summary">
      <h2>Your order</h2>
      {(quote?.items || items).map(item => <p key={item.slug}><span>{item.name} × {item.qty}</span><strong>{formatMoney((item.unitPriceMinor ?? item.priceMinor) * item.qty, quote?.currency || 'PKR')}</strong></p>)}
      {quote ? <>
        <p><span>Shipping</span><strong>{formatMoney(quote.shippingMinor, quote.currency)}</strong></p>
        <p className="total"><span>Total</span><strong>{formatMoney(quote.totalMinor, quote.currency)}</strong></p>
      </> : <p className="hint">Waiting for server pricing.</p>}
    </aside>
  </div>;
}
