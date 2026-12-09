import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeItems, calculateTotals, leadTransitions, orderTransitions, formatMoney } from '../src/lib/commerce.js';
import { seedProducts, seedServices } from '../src/lib/catalog.js';
const products = [
  {
    slug: 'fan-motor',
    name: 'Fan motor',
    sku: 'FM1',
    priceMinor: 12500,
    stock: 4,
    status: 'published'
  },
  {
    slug: 'cap',
    name: 'Capacitor',
    sku: 'CAP1',
    priceMinor: 4500,
    stock: 1,
    status: 'published'
  }
];
test('duplicate lines merge to a single authoritative quantity', () => {
  assert.deepEqual(mergeItems([{ slug: 'cap', qty: 1 }, { slug: 'cap', qty: 2 }]), [{ slug: 'cap', qty: 3 }]);
});
test('invalid quantities and excessive merged quantities are rejected', () => {
  for (const qty of [0, -1, 1.5, 100, NaN])
    assert.throws(() => mergeItems([{ slug: 'cap', qty }]));
  assert.throws(() => mergeItems([{ slug: 'cap', qty: 60 }, { slug: 'cap', qty: 40 }]));
});
test('server catalog prices override client-supplied prices', () => {
  const totals = calculateTotals([{ slug: 'fan-motor', qty: 2, unitPriceMinor: 1 }, { slug: 'cap', qty: 1 }], products, 1000);
  assert.equal(totals.subtotalMinor, 29500);
  assert.equal(totals.totalMinor, 30500);
  assert.equal(totals.items[0].unitPriceMinor, 12500);
});
test('insufficient stock is rejected, including merged duplicates', () => {
  assert.throws(() => calculateTotals([{ slug: 'cap', qty: 1 }, { slug: 'cap', qty: 1 }], products), /Insufficient stock/);
});
test('unpublished and missing products cannot be ordered', () => {
  assert.throws(() => calculateTotals([{ slug: 'unknown', qty: 1 }], products), /available/);
  assert.throws(() => calculateTotals([{ slug: 'cap', qty: 1 }], [{ ...products[1], status: 'archived' }]), /available/);
});
test('negative shipping and invalid catalog prices are rejected', () => {
  assert.throws(() => calculateTotals([{ slug: 'cap', qty: 1 }], products, -1));
  assert.throws(() => calculateTotals([{ slug: 'cap', qty: 1 }], [{ ...products[1], priceMinor: -1 }]));
});
test('final lead and order states have no further transitions', () => {
  assert.deepEqual(leadTransitions.completed, []);
  assert.deepEqual(leadTransitions.cancelled, []);
  assert.deepEqual(orderTransitions.delivered, []);
  assert.deepEqual(orderTransitions.cancelled, []);
  assert.ok(orderTransitions.pending.includes('cancelled'));
});
test('sample catalog has unique slugs and product SKUs', () => {
  assert.equal(new Set(seedServices.map(x => x.slug)).size, seedServices.length);
  assert.equal(new Set(seedProducts.map(x => x.slug)).size, seedProducts.length);
  assert.equal(new Set(seedProducts.map(x => x.sku)).size, seedProducts.length);
});
test('money formatter retains fractional minor units', () => {
  assert.match(formatMoney(125050), /1,250\.50/);
});
