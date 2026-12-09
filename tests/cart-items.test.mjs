import test from 'node:test';
import assert from 'node:assert/strict';
import { addCartItem, remainingCartQuantity } from '../src/lib/cart-items.js';

const product = { slug: 'ac-compressor', name: 'Test compressor', image: '/images/compressor.jpg', stock: 5, priceMinor: 3850000 };

test('adding all five units fills the cart and rejects any further additions', () => {
  const items = addCartItem([], product, 5);
  assert.equal(items[0].qty, 5);
  assert.equal(remainingCartQuantity(product, 5), 0);
  assert.equal(addCartItem(items, product, 1), items);
});

test('repeated additions respect the quantity already in the cart', () => {
  const items = addCartItem([], product, 3);
  assert.equal(remainingCartQuantity(product, 3), 2);
  assert.equal(addCartItem(items, product, 2)[0].qty, 5);
  assert.equal(addCartItem(items, product, 3), items);
});

test('invalid quantities and unavailable products are not added', () => {
  const items = [];
  for (const quantity of [0, -1, 1.5, 6, NaN]) {
    assert.equal(addCartItem(items, product, quantity), items);
  }
  assert.equal(addCartItem(items, { ...product, stock: 0 }, 1), items);
  assert.equal(remainingCartQuantity({ ...product, stock: 500 }), 99);
});
