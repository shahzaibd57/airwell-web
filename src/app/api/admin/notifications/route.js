import { route, json, assertOrigin, requireDB, limit } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { getEmailConfiguration } from '@/lib/email-config';
import { Notification } from '@/models';
import { deliverNotifications } from '@/server/notifications';

export const runtime = 'nodejs';
export const maxDuration = 60;

export const GET = route(async () => {
  await requireAdmin();
  requireDB();
  await connectDB();
  const config = getEmailConfiguration();
  const [items, counts] = await Promise.all([
    Notification.find().sort({ createdAt: -1 }).limit(30)
      .select('reference audience recipient subject status attempts sentAt lastError testMode createdAt nextAttemptAt').lean(),
    Notification.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);
  return json({
    configured: config.ready,
    testMode: config.testMode,
    problems: config.problems,
    counts: Object.fromEntries(counts.map(item => [item._id, item.count])),
    items
  });
});

export const POST = route(async request => {
  assertOrigin(request);
  await requireAdmin();
  requireDB();
  await limit(request, 'admin-email-queue', 10, 15);
  return json(await deliverNotifications());
});
