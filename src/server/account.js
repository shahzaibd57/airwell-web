import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { User, Audit } from '@/models';
import { HttpError } from '@/lib/http';
import { signSession } from '@/lib/auth';
import { prepareAccountChanges, AccountChangeError } from '@/lib/account-changes';

export async function updateAdminAccount(actor, input) {
  await connectDB();
  const user = await User.findOne({
    _id: actor._id, active: true, role: 'admin', authVersion: actor.authVersion
  }).select('+passwordHash').lean();

  if (!user) throw new HttpError(401, 'Your session has changed. Please sign in again.', 'UNAUTHORIZED');

  let prepared;
  try {
    prepared = await prepareAccountChanges(user, input);
  } catch (error) {
    if (error instanceof AccountChangeError) throw new HttpError(400, error.message, error.code);
    throw error;
  }

  // Check signing configuration before saving, so a bad secret cannot lock out the user.
  const token = await signSession({ _id: user._id, authVersion: prepared.nextAuthVersion });
  await Audit.init();

  let updatedUser;
  try {
    await mongoose.connection.transaction(async session => {
      updatedUser = await User.findOneAndUpdate({
        _id: user._id, active: true, role: 'admin', authVersion: user.authVersion
      }, {
        $set: prepared.updates,
        $inc: { authVersion: 1 }
      }, { session, new: true, runValidators: true }).select('email').lean();

      if (!updatedUser) throw new HttpError(409, 'Your account changed. Sign in again before retrying.', 'ACCOUNT_CHANGED');

      // Audit only the action and actor. Never include passwords or password hashes.
      await Audit.create([{
        actor: user.email,
        action: prepared.auditAction,
        entity: 'user',
        entityId: String(user._id)
      }], { session });
    });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'That login email is already used by another account.', 'EMAIL_IN_USE');
    throw error;
  }

  return { email: updatedUser.email, token };
}
