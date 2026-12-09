// Only publish facts supplied by the business. Never create example credentials.
function plainText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function verifiedList(values, verified) {
  if (verified !== true || !Array.isArray(values)) return [];
  return [...new Set(values.map(plainText).filter(Boolean))];
}

export function getTrustContent(settings = {}) {
  return {
    story: plainText(settings.companyStory),
    team: plainText(settings.teamIntroduction),
    qualifications: verifiedList(settings.qualifications, settings.qualificationsVerified),
    partners: verifiedList(settings.brandPartners, settings.partnershipsVerified)
  };
}
