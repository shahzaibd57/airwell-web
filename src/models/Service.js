// MongoDB model: Service
import { Schema, model, opts, image, status } from "./schemaHelpers.js";

const ServiceSchema = new Schema({
  slug: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  image,
  shortDescription: String,
  description: String,
  category: String,
  priceMinor: {
    type: Number,
    default: null,
    min: 0,
    validate: v => v === null || Number.isSafeInteger(v)
  },
  duration: String,
  inclusions: [String],
  exclusions: [String],
  featured: Boolean,
  status
}, opts);
ServiceSchema.index({ status: 1, featured: 1 });

export const Service = model("Service", ServiceSchema);
