import test from 'node:test';
import assert from 'node:assert/strict';
import { getCallLink } from '../src/lib/phone.js';

test('call links use the configured number without changing its country or local prefix', () => {
  assert.equal(getCallLink('0300 1234567'), 'tel:03001234567');
  assert.equal(getCallLink('+92 (300) 123-4567'), 'tel:+923001234567');
});

test('missing or invalid numbers do not create a misleading call action', () => {
  for (const value of ['', null, 1234567890, 'Contact us', 'javascript:alert(1)', '+92+1234567', '123', '1234567890123456']) {
    assert.equal(getCallLink(value), null);
  }
  assert.equal(getCallLink(), null);
});
