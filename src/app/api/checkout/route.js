import { route, json, assertOrigin, readJson, requireDB, limit } from '@/lib/http';
import { checkoutSchema } from '@/lib/validation';
import { createOrder } from '@/server/orders';
import { orderToken } from '@/lib/auth';
import { after } from 'next/server';
import { deliverNotificationsSafely } from '@/server/notifications';
export const runtime = 'nodejs';
export const maxDuration = 60;
export const POST = route(async (req) => {
  // 1. Validate the request and limit repeated submissions.
  assertOrigin(req);
  requireDB();
  const input = checkoutSchema.parse(await readJson(req));
  await limit(req, 'checkout', 15, 15);
  await orderToken('configuration-check');
  // 2. The server calculates prices and updates stock in a transaction.
  const order = await createOrder(input);
  after(deliverNotificationsSafely);
  const response = json({ reference: order.reference, totalMinor: order.totalMinor, currency: order.currency }, 201);
  // 3. Give this customer permission to see their order receipt.
  response.cookies.set('airwell_receipt', await orderToken(order.reference), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 86400
  });
  return response;
});
