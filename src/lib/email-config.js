// Return a status object instead of throwing: email setup must not break checkout.
export function getEmailConfiguration(env = process.env) {
  const apiKey = env.RESEND_API_KEY?.trim() || '';
  const sender = env.EMAIL_FROM?.trim() || '';
  const adminEmail = env.NOTIFICATION_EMAIL?.trim() || '';
  const testMode = env.EMAIL_TEST_MODE ? env.EMAIL_TEST_MODE === 'true' : env.NODE_ENV !== 'production';
  const problems = [];
  const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
  const senderAddress = sender.match(/<([^<>]+)>$/)?.[1] || sender;

  if (!apiKey.startsWith('re_')) problems.push('RESEND_API_KEY');
  if (!emailPattern.test(senderAddress) || /[\r\n]/.test(sender)) problems.push('EMAIL_FROM');
  if (!emailPattern.test(adminEmail)) problems.push('NOTIFICATION_EMAIL');
  if (!testMode && senderAddress.toLowerCase().endsWith('@resend.dev')) {
    problems.push('A verified sender domain is required when test mode is off');
  }
  if (env.EMAIL_TEST_MODE && !['true', 'false'].includes(env.EMAIL_TEST_MODE)) problems.push('EMAIL_TEST_MODE');

  return { apiKey, sender, adminEmail, testMode, ready: problems.length === 0, problems };
}
