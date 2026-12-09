// MongoDB model: Product
import { Schema, model, opts, image, status, integer } from "./schemaHelpers.js";

const ProductSchema = new Schema({
  slug: { type: String, unique: true, required: true },
  sku: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  image,
  description: String,
  category: String,
  brand: String,
  modelNumber: String,
  galleryImages: [String],
  technicalSpecifications: [String],
  compatibility: String,
  warranty: String,
  returnConditions: String,
  deliveryCoverage: String,
  deliveryEstimate: String,
  priceMinor: integer,
  stock: integer,
  featured: Boolean,
  status
}, opts);
ProductSchema.index({ status: 1, category: 1 });

export const Product = model("Product", ProductSchema);
