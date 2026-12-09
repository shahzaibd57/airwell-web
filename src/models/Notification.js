import { Schema, model, opts } from './schemaHelpers.js';

// An outbox keeps email failures separate from successful customer requests.
const NotificationSchema = new Schema({
  key: { type: String, required: true, unique: true },
  reference: { type: String, required: true },
  audience: { type: String, enum: ['admin', 'customer'], required: true },
  recipient: { type: String, required: true },
  sender: { type: String, required: true },
  subject: { type: String, required: true },
  text: { type: String, required: true },
  testMode: Boolean,
  status: { type: String, enum: ['pending', 'processing', 'sent', 'failed'], default: 'pending' },
  attempts: { type: Number, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now },
  retryDeadline: { type: Date, default: () => new Date(Date.now() + 23 * 60 * 60 * 1000) },
  lockId: String,
  lockedUntil: Date,
  providerMessageId: String,
  sentAt: Date,
  lastError: String
}, opts);

NotificationSchema.index({ status: 1, nextAttemptAt: 1 });
export const Notification = model('Notification', NotificationSchema);
