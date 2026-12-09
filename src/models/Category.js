// MongoDB model: Category
import { Schema, model, opts } from "./schemaHelpers.js";

const CategorySchema = new Schema({ name: String, type: { type: String, enum: ['service', 'product'] } }, opts);
CategorySchema.index({ name: 1, type: 1 }, { unique: true });

export const Category = model("Category", CategorySchema);
