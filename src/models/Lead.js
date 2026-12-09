// MongoDB model: Lead
import { Schema, model, opts, History } from "./schemaHelpers.js";

const LeadSchema = new Schema({
  reference: { type: String, required: true, unique: true },
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service' },
  serviceSlug: String,
  serviceName: String,
  productId: { type: Schema.Types.ObjectId, ref: 'Product' },
  productSlug: String,
  productName: String,
  productSku: String,
  quotedPriceMinor: Number,
  currency: String,
  name: String,
  phone: String,
  email: String,
  address: String,
  preferredDate: String,
  message: String,
  privacyAcceptedAt: Date,
  policyVersion: String,
  status: {
    type: String,
    enum: [
      'new',
      'contacted',
      'scheduled',
      'in-progress',
      'completed',
      'cancelled'
    ],
    default: 'new'
  },
  notes: [String],
  history: [History]
}, opts);
LeadSchema.index({ status: 1, createdAt: -1 });

export const Lead = model("Lead", LeadSchema);
