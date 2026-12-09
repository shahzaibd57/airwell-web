// Resend works through HTTPS, so no extra SDK or SMTP package is needed.
export async function sendEmail(message, config, fetchRequest = fetch) {
  if (!config.ready) throw new Error('EMAIL_NOT_CONFIGURED');
  if (config.testMode && message.recipient !== config.adminEmail) {
    throw new Error('TEST_RECIPIENT_BLOCKED');
  }

  const response = await fetchRequest('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': message.key
    },
    body: JSON.stringify({ from: message.sender, to: [message.recipient], subject: message.subject, text: message.text }),
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    // Never log provider response bodies: they may contain customer data.
    throw new Error(`RESEND_HTTP_${response.status}`);
  }
  const result = await response.json();
  if (!result.id) throw new Error('RESEND_MISSING_MESSAGE_ID');
  return result.id;
}
