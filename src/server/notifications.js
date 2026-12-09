import { randomUUID } from 'node:crypto';
import { setTimeout } from 'node:timers/promises';
import { connectDB } from '../lib/db.js';
import { getEmailConfiguration } from '../lib/email-config.js';
import { sendEmail } from '../lib/send-email.js';
import { Notification } from '../models/Notification.js';
import { Settings } from '../models/Settings.js';
import { orderEmails } from '../lib/email-messages.js';

export async function queueEmails(messages, session) {
  for (const message of messages) {
    await Notification.updateOne(
      { key: message.key },
      { $setOnInsert: message },
      { upsert: true, session, setDefaultsOnInsert: true }
    );
  }
}

// Reconcile a saved order without changing the order or deducting stock again.
// Existing email jobs, including sent jobs, are preserved by their unique keys.
export async function queueSavedOrderEmails(order, session) {
  const config = getEmailConfiguration();
  if (!config.ready) {
    console.warn('[Airwell email] Order email configuration is incomplete; use the email recovery command after setup.');
    return [];
  }
  const settingsQuery = Settings.findOne({ key: 'main' }).lean();
  if (session) settingsQuery.session(session);
  const settings = await settingsQuery;
  const messages = orderEmails(order, settings?.brand || 'Airwell', config);
  await queueEmails(messages, session);
  return messages;
}

// Called after a successful response, or manually from the admin Email screen.
export async function deliverNotifications({ limit = 5, key } = {}) {
  const config = getEmailConfiguration();
  const totals = { sent: 0, retrying: 0, failed: 0 };
  if (!config.ready) return { ...totals, configured: false };
  await connectDB();

  const selection = key ? { key } : {};
  const now = new Date();
  // Resend remembers idempotency keys for 24h. Older uncertain deliveries need review.
  await Notification.updateMany({
    ...selection,
    $or: [{ status: 'pending' }, { status: 'processing', lockedUntil: { $lte: now } }],
    $and: [{ $or: [{ retryDeadline: { $lte: now } }, { attempts: { $gte: 5 } }] }]
  }, { $set: { status: 'failed', lastError: 'Delivery window expired or attempt limit reached. Review Resend logs before resending.' } });

  for (let count = 0; count < Math.min(5, limit); count++) {
    const lockId = randomUUID();
    const currentTime = new Date();
    const message = await Notification.findOneAndUpdate({
      ...selection,
      attempts: { $lt: 5 },
      retryDeadline: { $gt: currentTime },
      $or: [
        { status: 'pending', nextAttemptAt: { $lte: currentTime } },
        { status: 'processing', lockedUntil: { $lte: currentTime } }
      ]
    }, {
      $set: { status: 'processing', lockId, lockedUntil: new Date(Date.now() + 120000) },
      $inc: { attempts: 1 }
    }, { new: true, sort: { createdAt: 1 } }).lean();

    if (!message) break;
    try {
      const providerMessageId = await sendEmail(message, config);
      await Notification.updateOne({ _id: message._id, lockId }, {
        $set: { status: 'sent', sentAt: new Date(), providerMessageId, lastError: '' },
        $unset: { lockId: '', lockedUntil: '' }
      });
      totals.sent++;
    } catch (error) {
      const failed = message.attempts >= 5;
      const delay = Math.min(60 * 2 ** (message.attempts - 1), 3600);
      const safeCode = /^RESEND_|^EMAIL_NOT_CONFIGURED$|^TEST_RECIPIENT_BLOCKED$/.test(error.message)
        ? error.message : 'EMAIL_DELIVERY_FAILED';
      await Notification.updateOne({ _id: message._id, lockId }, {
        $set: { status: failed ? 'failed' : 'pending', lastError: safeCode, nextAttemptAt: new Date(Date.now() + delay * 1000) },
        $unset: { lockId: '', lockedUntil: '' }
      });
      totals[failed ? 'failed' : 'retrying']++;
    }
    // Keep this worker below the default Resend per-second sending rate.
    await setTimeout(600);
  }
  return { ...totals, configured: true };
}

export async function deliverNotificationsSafely() {
  try {
    return await deliverNotifications();
  } catch {
    console.error('[Airwell email] Queue processing failed; pending messages remain saved.');
  }
}
