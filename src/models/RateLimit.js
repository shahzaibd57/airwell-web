// MongoDB model: RateLimit
import { Schema, model } from "./schemaHelpers.js";

const LimitSchema = new Schema({ key: { type: String, unique: true }, count: Number, expiresAt: Date });
LimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimit = model("RateLimit", LimitSchema);
