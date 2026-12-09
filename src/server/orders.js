import mongoose from 'mongoose';
import { randomUUID, createHash } from 'node:crypto';
import { connectDB } from '@/lib/db';
import { Order, Product, Settings, Audit, Notification } from '@/models';
import { calculateTotals, mergeItems, orderTransitions } from '@/lib/commerce';
import { HttpError } from '@/lib/http';
import { getBusinessReadiness } from '@/lib/business';
import { getEmailConfiguration } from '@/lib/email-config';
import { queueSavedOrderEmails } from './notifications.js';

export async function quote(items, session = null) {
  let merged;
  try {
    merged = mergeItems(items);
  }
catch (e) {
    throw new HttpError(400, e.message, 'INVALID_QUANTITY');
  }
  const query = Product.find({ slug: { $in: merged.map(x => x.slug) }, status: 'published' }).lean();
  const settingsQuery = Settings.findOne({ key: 'main' }).lean();
  if (session) {
    query.session(session);
    settingsQuery.session(session);
  }
  const products = await query;
  const settings = await settingsQuery;
  if (!getBusinessReadiness(settings || {}).checkoutReady) {
    throw new HttpError(503, 'Online orders are currently unavailable. Please contact our team.', 'CHECKOUT_DISABLED');
  }
  try {
    return {
      ...calculateTotals(merged, products, settings?.shippingMinor ?? 0),
      currency: settings?.currency ?? 'PKR'
    };
  }
catch (e) {
    throw new HttpError(409, e.message, 'STOCK_OR_PRICE');
  }
}

export async function createOrder(input) {
  await connectDB();
  const emailConfig = getEmailConfiguration();
  if (emailConfig.ready) await Notification.init();
  let normalized;
  try {
    normalized = { ...input, items: mergeItems(input.items).sort((a, b) => a.slug.localeCompare(b.slug)) };
  }
catch (e) {
    throw new HttpError(400, e.message);
  }
  const requestHash = createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
  const key = input.idempotencyKey;
  const replay = async () => {
    const existing = await Order.findOne({ idempotencyKey: key }).lean();
    if (existing && existing.requestHash !== requestHash)
      throw new HttpError(409, 'Checkout key was already used for different details.');
    return existing;
  };
  const existing = await replay();
  if (existing) {
    await queueSavedOrderEmails(existing);
    return existing;
  }
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const found = await Order.findOne({ idempotencyKey: key }).session(session).lean();
      if (found) {
        if (found.requestHash !== requestHash)
          throw new HttpError(409, 'Checkout key conflict');
        await queueSavedOrderEmails(found, session);
        result = found;
        return;
      }
      const totals = await quote(normalized.items, session);
      for (const line of totals.items) {
        const updated = await Product.updateOne({
          slug: line.slug,
          status: 'published',
          stock: { $gte: line.qty },
          priceMinor: line.unitPriceMinor
        }, { $inc: { stock: -line.qty } }, { session });
        if (updated.modifiedCount !== 1)
          throw new HttpError(409, 'Stock or price changed. Refresh your cart.');
      }
      const [order] = await Order.create([
        {
          reference: 'AW-' + randomUUID(),
          idempotencyKey: key,
          requestHash,
          customer: input.customer,
          ...totals,
          paymentMethod: 'cod',
          orderStatus: 'pending',
          paymentStatus: 'unpaid',
          history: [{ status: 'pending', by: 'customer' }]
        }
      ], { session });
      result = order.toObject();
      await queueSavedOrderEmails(result, session);
    });
    return result;
  }
catch (e) {
    if (e.code === 11000) {
      const found = await replay();
      if (found) {
        await queueSavedOrderEmails(found);
        return found;
      }
    }
    throw e;
  }
finally {
    await session.endSession();
  }
}

export async function changeOrder(id, status, actor) {
  await connectDB();
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);
      if (!order)
        throw new HttpError(404, 'Order not found');
      if (!orderTransitions[order.orderStatus]?.includes(status))
        throw new HttpError(409, 'Invalid order transition');
      if (status === 'cancelled') {
        for (const line of order.items) {
          const updated = await Product.updateOne({ sku: line.sku }, { $inc: { stock: line.qty } }, { session });
          if (updated.matchedCount !== 1)
            throw new HttpError(409, 'Inventory record is missing. Resolve stock before cancelling.');
        }
      }
      order.orderStatus = status;
      if (status === 'delivered')
        order.paymentStatus = 'paid';
      order.history.push({ status, by: actor });
      await order.save({ session });
      await Audit.create([{ actor, action: status, entity: 'order', entityId: id }], { session });
      result = order.toObject();
    });
    return result;
  }
finally {
    await session.endSession();
  }
}
