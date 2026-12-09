import { z } from 'zod';
import { getBusinessReadiness, hasPolicyPlaceholders, policyPages } from './business.js';
const text = (max = 200) => z.string().trim().min(1, 'This field is required.').max(max);
const opt = (max = 200) => z.string().trim().max(max).optional().default('');
export const slugSchema = z.string().trim().min(1, 'Enter a URL slug, for example ac-repair.').max(100).regex(
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  'Use lowercase letters, numbers and hyphens only. Example: ac-repair (not AC Repair or a full URL).'
);
const phone = z.string().trim().min(7).max(25).regex(/^[+0-9 ()-]+$/);
const email = z.union([z.string().trim().email().max(254), z.literal('')]).optional().default('');
const image = z.string().max(500).refine(v => /^\/images\/[a-zA-Z0-9._/-]+$/.test(v) && !v.includes('..') || /^https:\/\//i.test(v), 'Use a local /images/ path or HTTPS URL');
const optionalList = (maxItems, maxLength) => z.array(text(maxLength)).max(maxItems).optional().default([]);
const price = z.number().int().min(0).max(1000000000);
const status = z.enum(['draft', 'published', 'archived']);
const base = {
  slug: slugSchema,
  name: text(120),
  image,
  category: text(80),
  description: text(5000),
  featured: z.boolean().default(false),
  status: status.default('draft')
};
export const serviceSchema = z.object({
  ...base,
  shortDescription: text(250),
  priceMinor: price.nullable(),
  duration: opt(),
  inclusions: z.array(text(300)).max(30),
  exclusions: z.array(text(300)).max(30)
});
export const productSchema = z.object({
  ...base,
  sku: text(80),
  brand: opt(100),
  modelNumber: opt(120),
  galleryImages: z.array(image).max(12).optional().default([]),
  technicalSpecifications: optionalList(30, 250),
  compatibility: opt(2000),
  warranty: opt(2000),
  returnConditions: opt(2000),
  deliveryCoverage: opt(500),
  deliveryEstimate: opt(200),
  priceMinor: price,
  stock: z.number().int().min(0).max(100000)
});
export const bookingSchema = z.object({
  serviceSlug: slugSchema.optional(),
  productSlug: slugSchema.optional(),
  name: text(120),
  phone,
  email,
  address: opt(500),
  preferredDate: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal('')]).optional().default(''),
  message: opt(1500),
  acceptPrivacy: z.literal(true)
}).superRefine((booking, context) => {
  if (Boolean(booking.serviceSlug) === Boolean(booking.productSlug)) {
    context.addIssue({ code: 'custom', path: ['serviceSlug'], message: 'Choose one service or product to ask about.' });
  }
});
export const itemsSchema = z.array(z.object({ slug: slugSchema, qty: z.number().int().min(1).max(99) })).min(1).max(50);
export const checkoutSchema = z.object({
  items: itemsSchema,
  idempotencyKey: z.string().uuid(),
  customer: z.object({
    name: text(120),
    phone,
    email,
    address: text(500),
    city: text(120),
    postalCode: opt(30),
    instructions: opt(500)
  }),
  paymentMethod: z.literal('cod'),
  acceptPolicy: z.literal(true)
});
export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform(s => s.toLowerCase()),
  password: z.string().min(1).max(72).refine(v => new TextEncoder().encode(v).length <= 72, 'Password too long')
});
export const categorySchema = z.object({ name: text(80), type: z.enum(['service', 'product']) });
export const settingsSchema = z.object({
  brand: text(80),
  tagline: opt(120),
  phone: z.union([phone, z.literal('')]).optional().default(''),
  email,
  hours: opt(150),
  address: opt(500),
  areas: z.array(text(120)).max(80),
  deliveryAreas: z.array(text(120)).max(80).optional(),
  deliveryEstimate: opt(200).optional(),
  // Optional fields preserve existing content when older clients omit them.
  companyStory: z.string().trim().max(6000).optional(),
  teamIntroduction: z.string().trim().max(3000).optional(),
  qualifications: z.array(text(250)).max(20).optional(),
  qualificationsVerified: z.boolean().optional(),
  brandPartners: z.array(text(120)).max(20).optional(),
  partnershipsVerified: z.boolean().optional(),
  currency: z.literal('PKR'),
  shippingMinor: price,
  demoMode: z.boolean(),
  bookingsEnabled: z.boolean().default(false),
  checkoutEnabled: z.boolean().default(false),
  policiesApproved: z.boolean().default(false),
  privacyPolicy: opt(12000),
  termsPolicy: opt(12000),
  shippingPolicy: opt(12000),
  refundPolicy: opt(12000)
}).superRefine((settings, context) => {
  if (settings.qualificationsVerified && !settings.qualifications?.length) {
    context.addIssue({ code: 'custom', path: ['qualifications'], message: 'List your genuine qualifications before marking them confirmed.' });
  }
  if (settings.partnershipsVerified && !settings.brandPartners?.length) {
    context.addIssue({ code: 'custom', path: ['brandPartners'], message: 'List genuine brand partnerships before marking them confirmed.' });
  }
  if (settings.policiesApproved) {
    for (const policy of policyPages) {
      if (!settings[policy.key].trim()) {
        context.addIssue({ code: 'custom', path: [policy.key], message: `Add the approved ${policy.title} text first.` });
      } else if (hasPolicyPlaceholders(settings[policy.key])) {
        context.addIssue({ code: 'custom', path: [policy.key], message: `Replace placeholder text in the ${policy.title} before approving policies.` });
      }
    }
  }
  if (settings.bookingsEnabled || settings.checkoutEnabled) {
    const readiness = getBusinessReadiness(settings);
    if (readiness.missing.length) {
      context.addIssue({ code: 'custom', path: ['bookingsEnabled'], message: `Before opening the website, complete: ${readiness.missing.join(', ')}.` });
    }
  }
});
export const reviewSchema = z.object({
  name: text(100),
  role: opt(100),
  quote: text(1500),
  rating: z.number().int().min(1).max(5),
  verified: z.boolean(),
  published: z.boolean()
}).refine(v => !v.published || v.verified, 'Only verified reviews may be published');
