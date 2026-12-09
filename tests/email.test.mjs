import test from 'node:test';
import assert from 'node:assert/strict';
import { getEmailConfiguration } from '../src/lib/email-config.js';
import { bookingEmails, orderEmails, testEmail } from '../src/lib/email-messages.js';
import { sendEmail } from '../src/lib/send-email.js';

const environment = {
  RESEND_API_KEY: 're_fake_key_for_unit_tests',
  EMAIL_FROM: 'Airwell <onboarding@resend.dev>',
  NOTIFICATION_EMAIL: 'owner@example.com',
  EMAIL_TEST_MODE: 'true'
};
const config = getEmailConfiguration(environment);
const booking = {
  reference: 'BK-test', serviceName: 'AC repair', name: 'Test customer',
  phone: '03001234567', email: 'customer@example.com'
};

test('email configuration reports missing settings without exposing secrets', () => {
  assert.equal(config.ready, true);
  assert.deepEqual(getEmailConfiguration({}).problems, ['RESEND_API_KEY', 'EMAIL_FROM', 'NOTIFICATION_EMAIL']);
  const liveTestSender = getEmailConfiguration({ ...environment, EMAIL_TEST_MODE: 'false' });
  assert.equal(liveTestSender.ready, false);
  assert.match(liveTestSender.problems[0], /verified sender domain/);
});

test('local mode redirects both admin and customer emails to the account owner', () => {
  const messages = bookingEmails(booking, 'Airwell', config);
  assert.equal(messages.length, 2);
  assert.ok(messages.every(message => message.recipient === 'owner@example.com'));
  assert.ok(messages.every(message => message.subject.startsWith('[LOCAL TEST]')));
  assert.notEqual(messages[0].key, messages[1].key);
  assert.deepEqual(messages, bookingEmails(booking, 'Airwell', config));
});

test('optional customer email creates no acknowledgement when omitted', () => {
  assert.equal(bookingEmails({ ...booking, email: '' }, 'Airwell', config).length, 1);
});

test('live mode uses the customer email only with a valid live configuration', () => {
  const liveConfig = getEmailConfiguration({ ...environment, EMAIL_FROM: 'Airwell <orders@airwell.example>', EMAIL_TEST_MODE: 'false' });
  assert.equal(liveConfig.ready, true);
  assert.equal(bookingEmails(booking, 'Airwell', liveConfig)[1].recipient, 'customer@example.com');
});

test('order acknowledgement correctly describes cash on delivery as unpaid', () => {
  const messages = orderEmails({
    reference: 'AW-test', customer: { name: 'Test customer', phone: '03001234567', email: 'customer@example.com' },
    items: [{ name: 'Compressor', qty: 1 }], totalMinor: 3850000, currency: 'PKR'
  }, 'Airwell', config);
  assert.equal(messages.length, 2);
  assert.match(messages[1].text, /Payment status: unpaid/);
  assert.match(messages[1].text, /Compressor x 1/);
});

test('Resend request includes a stable idempotency key and plain text content', async () => {
  const message = testEmail(config, 'TEST-unit');
  const fakeFetch = async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails');
    assert.equal(options.headers['Idempotency-Key'], message.key);
    const body = JSON.parse(options.body);
    assert.deepEqual(body.to, ['owner@example.com']);
    assert.equal(body.text, message.text);
    assert.equal(body.html, undefined);
    return new Response(JSON.stringify({ id: 'provider-test-id' }), { status: 200 });
  };
  assert.equal(await sendEmail(message, config, fakeFetch), 'provider-test-id');
});

test('provider errors are safe codes and cannot expose response contents', async () => {
  await assert.rejects(sendEmail(testEmail(config, 'TEST-error'), config,
    async () => new Response('private provider response', { status: 403 })),
  { message: 'RESEND_HTTP_403' });
});

test('test mode never sends a queued live email to an external customer', async () => {
  const message = { ...testEmail(config, 'TEST-safety'), recipient: 'someone-else@example.com' };
  await assert.rejects(sendEmail(message, config, async () => { throw new Error('Must not be called'); }),
    { message: 'TEST_RECIPIENT_BLOCKED' });
});
