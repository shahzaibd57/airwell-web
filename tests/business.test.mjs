import test from 'node:test';
import assert from 'node:assert/strict';
import { getBusinessReadiness } from '../src/lib/business.js';
import { bookingSchema } from '../src/lib/validation.js';

function readySettings() {
  return {
    brand: 'Test business', phone: '03001234567', email: 'test@example.com',
    address: 'Test office', hours: 'Monday–Saturday, 9 AM–6 PM', areas: ['Test area'],
    demoMode: false, policiesApproved: true, bookingsEnabled: true, checkoutEnabled: true,
    privacyPolicy: 'Test policy', termsPolicy: 'Test terms',
    shippingPolicy: 'Test shipping', refundPolicy: 'Test returns'
  };
}

test('booking requires complete business settings and an explicit enable switch', () => {
  assert.equal(getBusinessReadiness(readySettings()).bookingsReady, true);
  assert.equal(getBusinessReadiness({ ...readySettings(), bookingsEnabled: false }).bookingsReady, false);
  assert.equal(getBusinessReadiness({ ...readySettings(), demoMode: true }).bookingsReady, false);
  assert.equal(getBusinessReadiness({ ...readySettings(), policiesApproved: false }).bookingsReady, false);
  assert.equal(getBusinessReadiness({}).bookingsReady, false);
});

test('bookings and checkout can be controlled independently', () => {
  const state = getBusinessReadiness({ ...readySettings(), checkoutEnabled: false });
  assert.equal(state.bookingsReady, true);
  assert.equal(state.checkoutReady, false);
});

test('policy placeholders keep bookings and checkout unready', () => {
  const settings = {
    ...readySettings(),
    privacyPolicy: 'Privacy for [Business Name].',
    termsPolicy: 'Approved terms.',
    shippingPolicy: 'Shipping terms.',
    refundPolicy: 'Refund terms.'
  };
  const readiness = getBusinessReadiness(settings);
  assert.equal(readiness.bookingsReady, false);
  assert.equal(readiness.checkoutReady, false);
  assert.ok(readiness.missing.includes('Privacy Policy placeholders'));
});

test('policy placeholder detector allows numeric citations', async () => {
  const { hasPolicyPlaceholders } = await import('../src/lib/business.js');
  assert.equal(hasPolicyPlaceholders('See clause [1] for details.'), false);
  assert.equal(hasPolicyPlaceholders('See clause [ 123 ] for details.'), false);
  assert.equal(hasPolicyPlaceholders('Replace [Business Name] before publishing.'), true);
  assert.equal(hasPolicyPlaceholders('Replace [X] before publishing.'), true);
  assert.equal(hasPolicyPlaceholders('Replace [] before publishing.'), true);
  assert.equal(hasPolicyPlaceholders('TODO: review this policy.'), true);
});

test('short bracket placeholders block both flows even if switches and approval are enabled', () => {
  for (const policy of ['privacyPolicy', 'termsPolicy', 'shippingPolicy', 'refundPolicy']) {
    for (const placeholder of ['[X]', '[]']) {
      const readiness = getBusinessReadiness({ ...readySettings(), [policy]: `Details: ${placeholder}` });
      assert.equal(readiness.bookingsReady, false, `${policy}: ${placeholder}`);
      assert.equal(readiness.checkoutReady, false, `${policy}: ${placeholder}`);
    }
  }
});

test('booking requires an explicit boolean privacy acknowledgement', () => {
  const request = { serviceSlug: 'ac-repair', name: 'Test Customer', phone: '03001234567' };
  assert.equal(bookingSchema.safeParse(request).success, false);
  assert.equal(bookingSchema.safeParse({ ...request, acceptPrivacy: false }).success, false);
  assert.equal(bookingSchema.safeParse({ ...request, acceptPrivacy: 'on' }).success, false);
  assert.equal(bookingSchema.safeParse({ ...request, acceptPrivacy: true }).success, true);
});
