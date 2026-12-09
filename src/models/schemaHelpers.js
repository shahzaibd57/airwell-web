// Shared Mongoose field definitions.
import mongoose from 'mongoose';
export const { Schema } = mongoose;
export const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);
export const opts = { timestamps: true };
export const image = { type: String, required: true };
export const status = { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' };
export const integer = { type: Number, min: 0, validate: Number.isSafeInteger, required: true };
export const History = new Schema({ status: String, at: { type: Date, default: Date.now }, by: String }, { _id: false });
