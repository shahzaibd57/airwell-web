"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Trash2, ArrowRight, Minus, Plus, Check } from 'lucide-react';
import { useCart } from '@/store/cart';
import { formatMoney } from '@/lib/commerce';
import { api } from '@/lib/client';
import { remainingCartQuantity } from '@/lib/cart-items';
import { showDeliveryFeedback } from './DeliveryFeedback';

export function CartInitializer() {
  useEffect(() => {
    Promise.resolve(useCart.persist.rehydrate()).finally(() => useCart.getState().markReady());
  }, []);
  return null;
}

export function AddToCart({ item, large = false }) {
  const add = useCart(s => s.add);
  const ready = useCart(s => s.hydrated);
  const quantityInCart = useCart(state => state.items.find(line => line.slug === item.slug)?.qty || 0);
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const remaining = remainingCartQuantity(item, quantityInCart);
  const selectedQuantity = Math.max(1, Math.min(qty, remaining || 1));
  useEffect(() => {
    if (added) {
      const id = setTimeout(() => setAdded(false), 1600);
      return () => clearTimeout(id);
    }
  }, [added]);
  function handleAdd(event) {
    if (!ready || remaining === 0) return;
    const wasAdded = add(item, selectedQuantity);
    setAdded(wasAdded);
    if (wasAdded) {
      const rect = event.currentTarget.getBoundingClientRect();
      showDeliveryFeedback('Added to your cart', 'cart', {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    }
  }

  const buttonText = item.stock <= 0 ? 'Out of stock'
    : remaining === 0 ? 'Maximum in cart'
    : added ? 'Added to cart' : 'Add to cart';

  return <>
    <div className={large ? 'add-actions large' : 'add-actions'}>
      {large && <label>Quantity<input
        aria-label="Quantity to add"
        type="number"
        min={1}
        step={1}
        max={Math.max(1, remaining)}
        value={selectedQuantity}
        onChange={event => setQty(Math.max(1, Math.floor(Number(event.target.value) || 1)))}
        disabled={!ready || remaining === 0}
      /></label>}
      <button type="button" className="btn btn-primary full" disabled={!ready || remaining === 0} onClick={handleAdd}>
        {quantityInCart > 0 ? <Check size={17}/> : <ShoppingCart size={17}/>}{buttonText}
      </button>
      {(large || (ready && quantityInCart > 0)) && <Link href="/cart" className="btn btn-outline">View cart{ready && quantityInCart > 0 ? ` (${quantityInCart})` : ''}</Link>}
    </div>
    {ready && quantityInCart > 0 && <p className="hint cart-feedback" role="status">
      {quantityInCart} in your cart.{remaining === 0 ? ' You have reached the available quantity.' : ` You can add ${remaining} more.`}
    </p>}
  </>;
}

export default function CartPage({ currency = 'PKR', preview = false }) {
  const { items, hydrated, quantity, remove } = useCart();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const signature = JSON.stringify(items.map(({ slug, qty }) => ({ slug, qty })));
  useEffect(() => {
    if (!hydrated || preview || signature === '[]') {
      setQuote(null);
      return;
    }
    const controller = new AbortController();
    setQuote(null);
    setError('');
    setLoading(true);
    api('/api/cart/validate', { method: 'POST', body: { items: JSON.parse(signature) }, signal: controller.signal }).then(setQuote).catch(e => {
      if (e.name !== 'AbortError')
        setError(e.message);
    }).finally(() => {
      if (!controller.signal.aborted)
        setLoading(false);
    });
    return () => controller.abort();
  }, [signature, hydrated, preview]);
  if (!hydrated)
    return <p className="empty">Loading your cart…</p>;
  if (!items.length)
    return <div className="empty"><ShoppingCart size={48}/><h2>Your cart is empty</h2><Link href="/products" className="btn btn-primary">Browse spare parts</Link></div>;
  const subtotal = items.reduce((n, x) => n + x.priceMinor * x.qty, 0);
  return <div className="checkout-layout">
    <div className="cart-items">
      {items.map(item => {
        const unitPrice = quote?.items.find(line => line.slug === item.slug)?.unitPriceMinor ?? item.priceMinor;
        return <article className="cart-row" key={item.slug}>
          <img src={item.image} alt={item.name} width={80} height={80}/>
          <div className="cart-item-info">
            <Link href={`/products/${item.slug}`}><h3>{item.name}</h3></Link>
            <p>{formatMoney(unitPrice, currency)} each</p>
          </div>
          <div className="qty-control">
            <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => quantity(item.slug, item.qty - 1)} disabled={item.qty === 1}><Minus size={14}/></button>
            <span aria-live="polite">{item.qty}</span>
            <button type="button" aria-label={`Increase ${item.name}`} disabled={item.qty >= Math.min(99, item.stock)} onClick={() => quantity(item.slug, item.qty + 1)}><Plus size={14}/></button>
          </div>
          <button type="button" className="icon-btn" aria-label={`Remove ${item.name}`} onClick={() => remove(item.slug)}><Trash2 size={18}/></button>
        </article>;
      })}
    </div>
    <aside className="summary">
      <h2>Order summary</h2>
      <p><span>Subtotal</span><strong>{formatMoney(quote?.subtotalMinor ?? subtotal, currency)}</strong></p>
      <p><span>Shipping</span><strong>{quote ? formatMoney(quote.shippingMinor, currency) : 'Calculated on checkout'}</strong></p>
      <p className="total"><span>Total</span><strong>{formatMoney(quote?.totalMinor ?? subtotal, currency)}</strong></p>
      {loading && <p className="hint">Checking stock and prices…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {preview && <p className="hint">Demo prices; connect MongoDB to check out.</p>}
      {quote && !preview && !loading && !error
        ? <Link href="/checkout" className="btn btn-primary full">Proceed to checkout <ArrowRight size={18}/></Link>
        : <button disabled className="btn btn-primary full">Proceed to checkout</button>}
      <Link href="/products" className="text-link">Continue shopping</Link>
    </aside>
  </div>;
}
