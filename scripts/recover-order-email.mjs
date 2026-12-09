// Queue missing email jobs for one existing order. Never create an order or edit stock.
import mongoose from 'mongoose';
import { connectDB } from '../src/lib/db.js';
import { getEmailConfiguration } from '../src/lib/email-config.js';
import { Notification } from '../src/models/Notification.js';
import { Order } from '../src/models/Order.js';
import { queueSavedOrderEmails, deliverNotifications } from '../src/server/notifications.js';

try {
  const reference = process.argv[2];
  if (!reference?.startsWith('AW-')) throw new Error('Provide one order reference: npm.cmd run email:order -- AW-reference');
  const config = getEmailConfiguration();
  if (!config.ready) throw new Error(`Complete email configuration: ${config.problems.join(', ')}`);
  await connectDB();
  await Notification.init();
  const order = await Order.findOne({ reference }).lean();
  if (!order) throw new Error('That order reference was not found.');

  const messages = await queueSavedOrderEmails(order);
  for (const message of messages) {
    await deliverNotifications({ key: message.key, limit: 1 });
    const status = await Notification.findOne({ key: message.key }).select('status lastError').lean();
    console.log(`${message.audience} email: ${status.status}${status.lastError ? ` (${status.lastError})` : ''}`);
    if (status.status !== 'sent') process.exitCode = 1;
  }
  if (!order.customer.email) console.log('No customer acknowledgement: the order has no customer email address.');
  console.log('Existing order and product stock were not changed.');
} catch (error) {
  console.error(error.constructor === Error ? error.message : `Email recovery failed (${error.name}).`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
