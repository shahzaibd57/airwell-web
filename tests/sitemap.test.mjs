import test from 'node:test';
import assert from 'node:assert/strict';
import { collectSitemapItems } from '../src/lib/sitemap-catalog.js';

test('sitemap catalog includes published items beyond the first page', async () => {
  const records = Array.from({ length: 125 }, (_, i) => ({ slug: `item-${i}` }));
  const pages = [];
  const list = async (type, { page, limit }) => {
    assert.equal(type, 'products');
    pages.push(page);
    return { items: records.slice((page - 1) * limit, page * limit), total: records.length };
  };
  assert.deepEqual(await collectSitemapItems('products', list), records);
  assert.deepEqual(pages, [1, 2, 3]);
});

test('sitemap catalog collection respects its URL limit', async () => {
  const records = Array.from({ length: 130 }, (_, i) => ({ slug: `item-${i}` }));
  const list = async (_type, { page, limit }) => ({
    items: records.slice((page - 1) * limit, page * limit), total: records.length
  });
  assert.equal((await collectSitemapItems('services', list, 65)).length, 65);
});
