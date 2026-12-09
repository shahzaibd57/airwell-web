// Browser cart helpers. The server still checks real stock and prices at checkout.
export function remainingCartQuantity(product, quantityInCart = 0) {
  const stock = Number.isFinite(product.stock) ? Math.max(0, Math.floor(product.stock)) : 0;
  return Math.max(0, Math.min(99, stock) - quantityInCart);
}

export function addCartItem(items, product, quantity) {
  const existing = items.find(item => item.slug === product.slug);
  const remaining = remainingCartQuantity(product, existing?.qty || 0);

  // Reject invalid additions instead of silently claiming the item was added.
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > remaining) return items;

  const nextItem = {
    slug: product.slug,
    name: product.name,
    image: product.image,
    priceMinor: product.priceMinor,
    stock: product.stock,
    qty: (existing?.qty || 0) + quantity
  };

  return existing
    ? items.map(item => item.slug === product.slug ? nextItem : item)
    : [...items, nextItem];
}
