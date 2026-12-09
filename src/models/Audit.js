// MongoDB model: Audit
import { Schema, model, opts } from "./schemaHelpers.js";

const AuditSchema = new Schema({ actor: String, action: String, entity: String, entityId: String }, opts);

export const Audit = model("Audit", AuditSchema);
