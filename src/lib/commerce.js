export const formatMoney = (minor, currency = 'PKR') => minor == null ? 'Request a quote' : new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency,
  minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
  maximumFractionDigits: 2
}).format(minor / 100);

export function mergeItems(items) {
  const merged = new Map();
  for (const { slug, qty } of items) {
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 99)
      throw new Error('Invalid quantity');
    const n = (merged.get(slug) || 0) + qty;
    if (n > 99)
      throw new Error('Maximum quantity is 99 per product');
    merged.set(slug, n);
  }
  return Array.from(merged, ([slug, qty]) => ({ slug, qty }));
}

export function calculateTotals(items, products, shippingMinor = 0) {
  const map = new Map(products.map(x => [x.slug, x]));
  const lines = mergeItems(items).map(({ slug, qty }) => {
    const p = map.get(slug);
    if (!p || p.status !== 'published')
      throw new Error('A product is no longer available');
    if (!Number.isSafeInteger(p.stock) || p.stock < qty)
      throw new Error(`Insufficient stock: ${p.name}`);
    if (!Number.isSafeInteger(p.priceMinor) || p.priceMinor < 0)
      throw new Error('Invalid product price');
    return {
      slug,
      sku: p.sku,
      name: p.name,
      unitPriceMinor: p.priceMinor,
      qty
    };
  });
  const subtotalMinor = lines.reduce((n, l) => n + l.unitPriceMinor * l.qty, 0);
  const totalMinor = subtotalMinor + shippingMinor;
  if (!Number.isSafeInteger(totalMinor) || !Number.isSafeInteger(shippingMinor) || shippingMinor < 0)
    throw new Error('Invalid total');
  return { items: lines, subtotalMinor, shippingMinor, totalMinor };
}
export const leadTransitions = {
  new: ['contacted', 'cancelled'],
  contacted: ['scheduled', 'cancelled'],
  scheduled: ['in-progress', 'cancelled'],
  'in-progress': ['completed', 'cancelled'],
  completed: [],
  cancelled: []
};
export const orderTransitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: []
};
