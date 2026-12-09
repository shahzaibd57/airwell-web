// MongoDB model: Settings
import { Schema, model, opts, integer } from "./schemaHelpers.js";

const SettingsSchema = new Schema({
  key: { type: String, unique: true, default: 'main' },
  brand: String,
  tagline: String,
  phone: String,
  email: String,
  hours: String,
  address: String,
  areas: [String],
  deliveryAreas: [String],
  deliveryEstimate: { type: String, default: '' },
  companyStory: { type: String, default: '' },
  teamIntroduction: { type: String, default: '' },
  qualifications: [String],
  qualificationsVerified: { type: Boolean, default: false },
  brandPartners: [String],
  partnershipsVerified: { type: Boolean, default: false },
  currency: { type: String, default: 'PKR' },
  shippingMinor: { ...integer, default: 0 },
  demoMode: { type: Boolean, default: true },
  bookingsEnabled: { type: Boolean, default: false },
  checkoutEnabled: { type: Boolean, default: false },
  policiesApproved: { type: Boolean, default: false },
  privacyPolicy: { type: String, default: '' },
  termsPolicy: { type: String, default: '' },
  shippingPolicy: { type: String, default: '' },
  refundPolicy: { type: String, default: '' }
}, opts);

export const Settings = model("Settings", SettingsSchema);
