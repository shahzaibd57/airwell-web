import test from 'node:test';
import assert from 'node:assert/strict';
import { slugSchema, serviceSchema, productSchema } from '../src/lib/validation.js';
import { api } from '../src/lib/client.js';

test('slug validation explains the expected format', () => {
  assert.equal(slugSchema.parse(' ac-repair '), 'ac-repair');
  const result = slugSchema.safeParse('AC Repair');
  assert.equal(result.success, false);
  assert.match(result.error.flatten().formErrors[0], /lowercase letters/);
});

test('invalid service fields are identified by name', () => {
  const result = serviceSchema.safeParse({
    name: 'AC Repair', slug: 'AC Repair', image: '/images/repair.jpg',
    category: 'Repair', description: 'Test repair service.', shortDescription: 'Inspect an AC.',
    priceMinor: 250000, inclusions: [], exclusions: [], status: 'published'
  });
  assert.equal(result.success, false);
  assert.match(result.error.flatten().fieldErrors.slug[0], /ac-repair/);
});

test('API errors retain field names for inline form feedback', async context => {
  context.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    error: { code: 'VALIDATION', message: 'Check fields.', fieldErrors: { slug: ['Use lowercase letters.'] } }
  }), { status: 400, headers: { 'Content-Type': 'application/json' } }));

  await assert.rejects(api('/api/admin/services'), error => {
    assert.equal(error.status, 400);
    assert.equal(error.code, 'VALIDATION');
    assert.deepEqual(error.fieldErrors, { slug: ['Use lowercase letters.'] });
    return true;
  });
});
