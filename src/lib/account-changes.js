import bcrypt from 'bcryptjs';

export class AccountChangeError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

// Prepare a safe update; this function never writes to the database.
export async function prepareAccountChanges(user, input) {
  const currentPasswordMatches = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!currentPasswordMatches) {
    throw new AccountChangeError('Your current password is incorrect.', 'CURRENT_PASSWORD');
  }

  const updates = {};
  if (input.newEmail !== user.email) updates.email = input.newEmail;
  if (input.newPassword) updates.passwordHash = await bcrypt.hash(input.newPassword, 12);

  if (!Object.keys(updates).length) {
    throw new AccountChangeError('Enter a different email address or a new password.', 'NO_CHANGES');
  }

  return {
    updates,
    nextAuthVersion: user.authVersion + 1,
    auditAction: input.newPassword ? 'admin_credentials_changed' : 'admin_email_changed'
  };
}
