// MongoDB model: Review
import { Schema, model, opts } from "./schemaHelpers.js";

const ReviewSchema = new Schema({
  name: String,
  role: String,
  quote: String,
  rating: { type: Number, min: 1, max: 5 },
  verified: { type: Boolean, default: false },
  published: { type: Boolean, default: false }
}, opts);

export const Review = model("Review", ReviewSchema);
