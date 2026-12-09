import { route, json, requireDB } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Lead, Order, Service, Product } from '@/models';
export const GET = route(async () => {
  requireDB();
  await requireAdmin();
  await connectDB();
  const [newLeads, pendingOrders, services, lowStock, revenue, recent] = await Promise.all([
    Lead.countDocuments({ status: 'new' }),
    Order.countDocuments({ orderStatus: 'pending' }),
    Service.countDocuments({ status: 'published' }),
    Product.countDocuments({ status: 'published', stock: { $lte: 5 } }),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: 'totalMinor' } } }]),
    Lead.find().sort({ createdAt: -1 }).limit(5).select('reference serviceName status createdAt').lean()
  ]);
  return json({
    newLeads,
    pendingOrders,
    services,
    lowStock,
    paidRevenueMinor: revenue[0]?.total || 0,
    recent
  });
});
