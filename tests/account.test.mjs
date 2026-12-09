import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { accountChangeSchema } from '../src/lib/account-validation.js';
import { prepareAccountChanges } from '../src/lib/account-changes.js';

const currentPassword = 'Current-password-for-unit-test';
const user = { email: 'admin@example.com', authVersion: 3, passwordHash: await bcrypt.hash(currentPassword, 4) };

function input(overrides = {}) {
  return { newEmail: user.email, currentPassword, newPassword: '', confirmPassword: '', ...overrides };
}

test('account changes normalize email and allow email-only updates', async () => {
  const validated = accountChangeSchema.parse(input({ newEmail: ' NEW@example.com ' }));
  const result = await prepareAccountChanges(user, validated);
  assert.deepEqual(result.updates, { email: 'new@example.com' });
  assert.equal(result.nextAuthVersion, 4);
});

test('new passwords are hashed and never included as plaintext in a database update', async () => {
  const newPassword = 'New-password-for-unit-test';
  const validated = accountChangeSchema.parse(input({ newPassword, confirmPassword: newPassword }));
  const result = await prepareAccountChanges(user, validated);
  assert.notEqual(result.updates.passwordHash, newPassword);
  assert.equal(await bcrypt.compare(newPassword, result.updates.passwordHash), true);
  assert.equal(Object.hasOwn(result.updates, 'newPassword'), false);
  assert.equal(Object.hasOwn(result.updates, 'currentPassword'), false);
});

test('incorrect current passwords cannot prepare an update', async () => {
  await assert.rejects(prepareAccountChanges(user, input({ newEmail: 'new@example.com', currentPassword: 'wrong' })), { code: 'CURRENT_PASSWORD' });
});

test('requests without any change are rejected', async () => {
  await assert.rejects(prepareAccountChanges(user, input()), { code: 'NO_CHANGES' });
});

test('password strength, confirmation and byte limits are enforced', () => {
  assert.equal(accountChangeSchema.safeParse(input({ newPassword: 'short', confirmPassword: 'short' })).success, false);
  assert.equal(accountChangeSchema.safeParse(input({ newPassword: 'Long-new-password', confirmPassword: 'different' })).success, false);
  assert.equal(accountChangeSchema.safeParse(input({ newPassword: '😀'.repeat(20), confirmPassword: '😀'.repeat(20) })).success, false);
});

test('account endpoint input cannot select another user or change roles', () => {
  assert.equal(accountChangeSchema.safeParse({ ...input(), role: 'admin', userId: 'someone-else' }).success, false);
  assert.equal(accountChangeSchema.safeParse(input({ newEmail: 'not-an-email' })).success, false);
});
