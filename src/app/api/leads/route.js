import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { after } from 'next/server';
import { route, json, assertOrigin, readJson, limit, requireDB, HttpError } from '@/lib/http';
import { bookingSchema } from '@/lib/validation';
import { connectDB } from '@/lib/db';
import { Service, Product, Lead, Settings, Notification } from '@/models';
import { getBusinessReadiness } from '@/lib/business';
import { getEmailConfiguration } from '@/lib/email-config';
import { bookingEmails } from '@/lib/email-messages';
import { queueEmails, deliverNotificationsSafely } from '@/server/notifications';
export const runtime = 'nodejs';
export const maxDuration = 60;
export const POST = route(async (req) => {
  // 1. Check the request and validate the booking form.
  assertOrigin(req);
  requireDB();
  const body = bookingSchema.parse(await readJson(req));
  if (body.preferredDate) {
    const date = new Date(body.preferredDate + 'T00:00:00Z');
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== body.preferredDate || body.preferredDate < new Date().toISOString().slice(0, 10))
      throw new HttpError(400, 'Choose a valid future date');
  }
  // 2. Limit repeated submissions and find the selected service.
  await limit(req, 'booking', 12, 15);
  await connectDB();
  const [svc, product, settings] = await Promise.all([
    body.serviceSlug ? Service.findOne({ slug: body.serviceSlug, status: 'published' }).lean() : null,
    body.productSlug ? Product.findOne({ slug: body.productSlug, status: 'published' }).lean() : null,
    Settings.findOne({ key: 'main' }).lean()
  ]);
  if (body.serviceSlug && !svc)
    throw new HttpError(404, 'This service is not available');
  if (body.productSlug && !product)
    throw new HttpError(404, 'This product is not available');
  if (!getBusinessReadiness(settings || {}).bookingsReady) {
    throw new HttpError(503, 'Online service requests are currently unavailable. Please contact our team.', 'BOOKING_DISABLED');
  }
  // 3. Save the booking and its email queue together. Never send email in a transaction.
  const emailConfig = getEmailConfiguration();
  if (emailConfig.ready) await Notification.init();
  const lead = await mongoose.connection.transaction(async session => {
    const [record] = await Lead.create([{
      ...body,
      ...(product ? { message: [body.message, `Referenced product: ${product.name} (SKU: ${product.sku})`].filter(Boolean).join('\n').slice(0, 1800) } : {}),
      ...(svc ? { serviceId: svc._id, serviceSlug: svc.slug, serviceName: svc.name, quotedPriceMinor: svc.priceMinor } : {
        serviceSlug: 'product-compatibility',
        serviceName: 'Product compatibility enquiry'
      }),
      ...(product ? { productId: product._id, productSlug: product.slug, productName: product.name, productSku: product.sku } : {}),
      privacyAcceptedAt: new Date(),
      policyVersion: settings.updatedAt?.toISOString(),
      currency: settings.currency,
      reference: 'BK-' + randomUUID(),
      history: [{ status: 'new', by: 'customer' }]
    }], { session });

    if (emailConfig.ready) {
      await queueEmails(bookingEmails(record.toObject(), settings.brand, emailConfig), session);
    }
    return record;
  });

  // 4. Respond first. A provider failure must not turn a saved booking into an error.
  after(deliverNotificationsSafely);
  return json({
    reference: lead.reference,
    message: product
      ? 'Your compatibility enquiry has been saved. Our team will review the product and contact you.'
      : 'Your service request has been saved. Our team will contact you to confirm the quotation and visit time.'
  }, 201);
});
