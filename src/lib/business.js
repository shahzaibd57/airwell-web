// Shared rules used by the settings form, public pages and API handlers.
export const policyPages = [
  { key: 'privacyPolicy', slug: 'privacy-policy', title: 'Privacy Policy' },
  { key: 'termsPolicy', slug: 'terms', title: 'Terms & Conditions' },
  { key: 'shippingPolicy', slug: 'shipping-policy', title: 'Shipping Policy' },
  { key: 'refundPolicy', slug: 'refund-policy', title: 'Returns & Refunds' }
];

export function hasPolicyPlaceholders(value = '') {
  return /\[(?!\s*\d+\s*\])[^\[\]\r\n]*\]|\b(?:TODO|TBD|PLACEHOLDER|LOREM\s+IPSUM|REPLACE_ME)\b/i.test(value);
}

export function getBusinessReadiness(settings = {}) {
  const missing = [];
  for (const field of ['brand', 'phone', 'email', 'address', 'hours']) {
    if (!settings[field]?.trim()) missing.push(field);
  }
  if (settings.hours === 'Contact us for opening hours') missing.push('confirmed hours');
  if (!settings.areas?.length) missing.push('service areas');
  if (settings.demoMode !== false) missing.push('live business information');
  if (!settings.policiesApproved) missing.push('owner policy approval');
  for (const policy of policyPages) {
    const text = settings[policy.key]?.trim() || '';
    if (!text) missing.push(policy.title);
    else if (hasPolicyPlaceholders(text)) missing.push(`${policy.title} placeholders`);
  }

  return {
    missing,
    bookingsReady: missing.length === 0 && settings.bookingsEnabled === true,
    checkoutReady: missing.length === 0 && settings.checkoutEnabled === true
  };
}
