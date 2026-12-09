import { formatMoney } from './commerce.js';

// Save the final recipient and content now, so retries send the same message.
function makeMessage(type, record, audience, recipient, subject, text, config) {
  return {
    key: `${type}-${record.reference}-${audience}`,
    reference: record.reference,
    audience,
    recipient: config.testMode ? config.adminEmail : recipient,
    sender: config.sender,
    subject: config.testMode ? `[LOCAL TEST] ${subject}` : subject,
    text,
    testMode: config.testMode
  };
}

export function bookingEmails(booking, brand, config) {
  const productDetails = booking.productName ? `Product: ${booking.productName} (SKU: ${booking.productSku})\n` : '';
  const messageDetails = booking.message ? `\nCustomer message: ${booking.message}\n` : '';
  const requestType = booking.productName ? 'product compatibility enquiry' : 'service request';
  const messages = [makeMessage('booking', booking, 'admin', config.adminEmail,
    `${brand}: new ${requestType} ${booking.reference}`,
    `A new ${requestType} has been saved.\n\nReference: ${booking.reference}\nService: ${booking.serviceName}\n${productDetails}Customer: ${booking.name}\nPhone: ${booking.phone}\nPreferred date: ${booking.preferredDate || 'Not specified'}\n${messageDetails}\nOpen the admin Bookings screen to review the request.`, config)];

  if (booking.email) {
    messages.push(makeMessage('booking', booking, 'customer', booking.email,
      `${brand}: we received your ${booking.productName ? 'compatibility enquiry' : 'service request'}`,
      `Thank you for contacting ${brand}.\n\nReference: ${booking.reference}\nService: ${booking.serviceName}\n${productDetails}\nYour request is saved. Our team will contact you to ${booking.productName ? 'check compatibility' : 'confirm the quotation and visit time'}. This email does not confirm an appointment.`, config));
  }
  return messages;
}

export function orderEmails(order, brand, config) {
  const total = formatMoney(order.totalMinor, order.currency);
  const items = order.items.map(item => `${item.name} x ${item.qty}`).join('\n');
  const messages = [makeMessage('order', order, 'admin', config.adminEmail,
    `${brand}: new order ${order.reference}`,
    `A new cash-on-delivery order has been saved.\n\nReference: ${order.reference}\nCustomer: ${order.customer.name}\nPhone: ${order.customer.phone}\n\n${items}\n\nTotal: ${total}\nPayment: unpaid, cash on delivery\n\nOpen the admin Orders screen to review and confirm fulfilment.`, config)];

  if (order.customer.email) {
    messages.push(makeMessage('order', order, 'customer', order.customer.email,
      `${brand}: order received ${order.reference}`,
      `Thank you for your order with ${brand}.\n\nReference: ${order.reference}\n\n${items}\n\nTotal: ${total}\nPayment method: cash on delivery\nPayment status: unpaid\n\nOur team will contact you to confirm fulfilment. Your order is not marked paid by this email.`, config));
  }
  return messages;
}

export function testEmail(config, reference) {
  return makeMessage('test', { reference }, 'admin', config.adminEmail,
    'Airwell email connection test',
    'Your Airwell website can send email through Resend.\n\nThis is only a connection test. No booking or order was created, and no stock was changed.', config);
}
