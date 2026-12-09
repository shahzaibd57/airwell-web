import test from 'node:test';
import assert from 'node:assert/strict';
import { isCurrentPage } from '../src/lib/navigation.js';

test('current-page links are recognized for scroll-to-top without rerouting', () => {
  assert.equal(isCurrentPage('/about', 'https://airwell.example/about'), true);
  assert.equal(isCurrentPage('/', 'https://airwell.example/#service-enquiry'), true);
});

test('different pages and filter changes still navigate', () => {
  assert.equal(isCurrentPage('/services', 'https://airwell.example/about'), false);
  assert.equal(isCurrentPage('/products?category=Compressors', 'https://airwell.example/products'), false);
  assert.equal(isCurrentPage('/products', 'https://airwell.example/products?category=Compressors'), false);
});

test('anchor links and external links are not suppressed', () => {
  assert.equal(isCurrentPage('#service-questions', 'https://airwell.example/faq'), false);
  assert.equal(isCurrentPage('https://other.example/about', 'https://airwell.example/about'), false);
  assert.equal(isCurrentPage({ pathname: '/about' }, 'https://airwell.example/about'), false);
});
