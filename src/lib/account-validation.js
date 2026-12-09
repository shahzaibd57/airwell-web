import { z } from 'zod';

const passwordBytes = value => new TextEncoder().encode(value).length <= 72;
const newPassword = z.union([
  z.literal(''),
  z.string().min(12, 'Use at least 12 characters.').max(72).refine(passwordBytes, 'Use at most 72 UTF-8 bytes.')
]);

export const accountChangeSchema = z.object({
  newEmail: z.string().trim().email('Enter a valid login email.').max(254).transform(value => value.toLowerCase()),
  currentPassword: z.string().min(1, 'Enter your current password.').max(72).refine(passwordBytes, 'Current password is too long.'),
  newPassword: newPassword.optional().default(''),
  confirmPassword: z.string().max(72).optional().default('')
}).strict().superRefine((input, context) => {
  if (input.newPassword !== input.confirmPassword) {
    context.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'The new passwords do not match.' });
  }
});
