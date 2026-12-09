import mongoose from 'mongoose';
import { deliverNotifications } from '../src/server/notifications.js';

try {
  console.log(await deliverNotifications());
} catch {
  console.error('Queue processing failed. Check the database connection and email configuration.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
