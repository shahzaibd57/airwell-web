import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDB } from '../src/lib/db.js';
import { getEmailConfiguration } from '../src/lib/email-config.js';
import { testEmail } from '../src/lib/email-messages.js';
import { Notification } from '../src/models/Notification.js';
import { queueEmails, deliverNotifications } from '../src/server/notifications.js';

try {
  const config = getEmailConfiguration();
  if (!config.ready) throw new Error(`Complete email configuration: ${config.problems.join(', ')}`);
  if (!config.testMode) throw new Error('This command requires EMAIL_TEST_MODE=true.');
  await connectDB();
  await Notification.init();
  const message = testEmail(config, `TEST-${randomUUID()}`);
  await queueEmails([message]);
  const result = await deliverNotifications({ limit: 1, key: message.key });
  console.log(result.sent ? 'Test email accepted by Resend. Check your inbox and spam folder.' : 'Test email not sent. Check admin Emails for the safe error code.');
  if (!result.sent) process.exitCode = 1;
} catch (error) {
  console.error(error.constructor === Error ? error.message : `Email test failed (${error.name}).`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
