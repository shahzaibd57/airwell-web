// MongoDB model: User
import { Schema, model, opts } from "./schemaHelpers.js";

const UserSchema = new Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin'], default: 'admin' },
  active: { type: Boolean, default: true },
  authVersion: { type: Number, default: 0 }
}, opts);

export const User = model("User", UserSchema);
