import { cookies } from 'next/headers';
import { checkOrderToken, session } from '@/lib/auth';
import { route, json, HttpError, requireDB } from '@/lib/http';
import { connectDB } from '@/lib/db';
import { Order } from '@/models';
export const GET = route(async (_req, { params }) => {
  requireDB();
  const { reference } = await params;
  const token = (await cookies()).get('airwell_receipt')?.value;
  if (!await checkOrderToken(token, reference) && !await session())
    throw new HttpError(404, 'Order not found');
  await connectDB();
  const order = await Order.findOne({ reference }).select('reference items subtotalMinor shippingMinor totalMinor currency paymentStatus orderStatus createdAt -_id').lean();
  if (!order)
    throw new HttpError(404, 'Order not found');
  return json(order);
});
