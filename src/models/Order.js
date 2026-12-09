// MongoDB model: Order
import { Schema, model, opts, integer, History } from "./schemaHelpers.js";

const Line = new Schema({
  slug: String,
  sku: String,
  name: String,
  unitPriceMinor: integer,
  qty: { type: Number, min: 1, max: 99, required: true }
}, { _id: false });
const OrderSchema = new Schema({
  reference: { type: String, unique: true, required: true },
  idempotencyKey: { type: String, unique: true, required: true },
  requestHash: { type: String, required: true },
  customer: {
    name: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    postalCode: String,
    instructions: String
  },
  items: [Line],
  subtotalMinor: integer,
  shippingMinor: integer,
  totalMinor: integer,
  currency: String,
  paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  orderStatus: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    ],
    default: 'pending'
  },
  history: [History]
}, opts);
OrderSchema.index({ orderStatus: 1, createdAt: -1 });

export const Order = model("Order", OrderSchema);
