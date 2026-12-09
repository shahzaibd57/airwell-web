import test from 'node:test';
import assert from 'node:assert/strict';
import { getTrustContent } from '../src/lib/trust-content.js';
import { settingsSchema } from '../src/lib/validation.js';

const settings = {
  brand: 'Test business', tagline: '', phone: '', email: '', hours: '', address: '',
  areas: [], currency: 'PKR', shippingMinor: 0, demoMode: true
};

test('existing settings still validate without any trust content', () => {
  const result = settingsSchema.parse(settings);
  assert.equal(Object.hasOwn(result, 'companyStory'), false);
  assert.equal(Object.hasOwn(result, 'qualifications'), false);
  assert.deepEqual(getTrustContent(), { story: '', team: '', qualifications: [], partners: [] });
});

test('unconfirmed credentials and partnerships stay hidden', () => {
  const content = getTrustContent({ qualifications: ['Unconfirmed claim'], brandPartners: ['Unconfirmed partner'] });
  assert.deepEqual(content.qualifications, []);
  assert.deepEqual(content.partners, []);
});

test('only owner-confirmed lists and entered text are returned', () => {
  const content = getTrustContent({
    companyStory: ' Our actual story. ', teamIntroduction: ' Our actual team. ',
    qualifications: [' Confirmed credential ', ''], qualificationsVerified: true,
    brandPartners: [' Confirmed partner '], partnershipsVerified: true
  });
  assert.deepEqual(content, {
    story: 'Our actual story.', team: 'Our actual team.',
    qualifications: ['Confirmed credential'], partners: ['Confirmed partner']
  });
});

test('verification cannot be enabled for an empty list', () => {
  const result = settingsSchema.safeParse({ ...settings, qualifications: [], qualificationsVerified: true });
  assert.equal(result.success, false);
  assert.ok(result.error.flatten().fieldErrors.qualifications);
});

test('policies cannot be marked approved with bracketed placeholders', () => {
  const result = settingsSchema.safeParse({
    ...settings,
    policiesApproved: true,
    privacyPolicy: '[Business Name] privacy policy',
    termsPolicy: '[Business Name] terms',
    shippingPolicy: '[Delivery Area] shipping policy',
    refundPolicy: '[Return Window] refund policy'
  });
  assert.equal(result.success, false);
  const errors = result.error.flatten().fieldErrors;
  assert.ok(errors.privacyPolicy);
  assert.ok(errors.termsPolicy);
  assert.ok(errors.shippingPolicy);
  assert.ok(errors.refundPolicy);
});
