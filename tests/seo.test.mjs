import test from 'node:test';
import assert from 'node:assert/strict';
import { pageMetadata } from '../src/lib/seo.js';

test('public metadata includes a page canonical and social descriptions', () => {
  const metadata = pageMetadata('/products/part-a', 'Part A', 'Details for part A.');
  assert.equal(metadata.alternates.canonical, '/products/part-a');
  assert.equal(metadata.openGraph.url, '/products/part-a');
  assert.equal(metadata.openGraph.title, 'Part A');
  assert.equal(metadata.twitter.card, 'summary_large_image');
});

test('private transactional pages are noindex and omit canonicals', () => {
  const metadata = pageMetadata('/checkout', 'Checkout', 'Private checkout.', { noindex: true });
  assert.deepEqual(metadata.robots, { index: false, follow: false });
  assert.equal(metadata.alternates, undefined);
});
