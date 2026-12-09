import { z } from 'zod';
import { Service, Product, Category, Review, Settings, Lead, Order, Audit } from '@/models';
import { serviceSchema, productSchema, categorySchema, reviewSchema, settingsSchema } from '@/lib/validation';
import { connectDB } from '@/lib/db';
import { HttpError } from '@/lib/http';
import { leadTransitions } from '@/lib/commerce';
import { changeOrder } from '@/server/orders';
export const entities = Object.assign(Object.create(null), {
  services: { model: Service, schema: serviceSchema },
  products: { model: Product, schema: productSchema },
  categories: { model: Category, schema: categorySchema },
  reviews: { model: Review, schema: reviewSchema },
  settings: { model: Settings, schema: settingsSchema },
  leads: { model: Lead },
  orders: { model: Order },
  audit: { model: Audit }
});

export async function adminList(entity, req) {
  await connectDB();
  const cfg = entities[entity];
  if (!cfg)
    throw new HttpError(404, 'Unknown resource');
  const search = new URL(req.url).searchParams;
  const page = Math.max(1, Math.min(1000, Number(search.get('page')) || 1));
  const filter = {};
  const status = search.get('status');
  if (status && ['leads', 'orders', 'services', 'products'].includes(entity))
    filter[entity === 'orders' ? 'orderStatus' : 'status'] = status;
  const q = search.get('q')?.slice(0, 100);
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const fields = entity === 'orders' ? ['reference', 'customer.name'] : entity === 'leads' ? ['reference', 'name', 'phone'] : entity === 'audit' ? ['actor', 'entity'] : ['name', 'slug'];
    filter.$or = fields.map(f => ({ [f]: rx }));
  }
  const rows = await cfg.model.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 50).limit(50).lean();
  return { items: rows, page, total: await cfg.model.countDocuments(filter) };
}

async function audit(actor, action, entity, id) {
  await Audit.create({ actor, action, entity, entityId: String(id) });
}

export async function adminCreate(entity, body, actor) {
  await connectDB();
  const cfg = entities[entity];
  if (!cfg?.schema || entity === 'settings')
    throw new HttpError(405, 'Resource cannot be created');
  const parsed = cfg.schema.parse(body);
  const row = await cfg.model.create(parsed);
  await audit(actor, 'create', entity, row._id);
  return row;
}

export async function adminUpdate(entity, id, body, actor) {
  await connectDB();
  const cfg = entities[entity];
  if (!cfg)
    throw new HttpError(404, 'Unknown resource');
  if (entity === 'orders') {
    return changeOrder(id, z.object({ status: z.string() }).parse(body).status, actor);
  }
  if (entity === 'leads') {
    const input = z.object({ status: z.string().optional(), note: z.string().trim().max(2000).optional() }).parse(body);
    const old = await Lead.findById(id).lean();
    if (!old)
      throw new HttpError(404, 'Lead not found');
    if (input.status && !leadTransitions[old.status]?.includes(input.status))
      throw new HttpError(409, 'Invalid lead transition');
    const update = {};
    if (input.status) {
      update.$set = { status: input.status };
      update.$push = { history: { status: input.status, by: actor } };
    }
    if (input.note) {
      update.$push = { ...update.$push, notes: input.note };
    }
    if (!Object.keys(update).length)
      throw new HttpError(400, 'No changes');
    const row = await Lead.findOneAndUpdate({ _id: id, status: old.status }, update, { new: true, runValidators: true });
    if (!row)
      throw new HttpError(409, 'Lead changed. Refresh and try again.');
    await audit(actor, 'update', entity, id);
    return row;
  }
  if (!cfg.schema)
    throw new HttpError(405, 'Resource is read only');
  const parsed = cfg.schema.parse(body);
  if (entity === 'settings') {
    const row = await Settings.findOneAndUpdate({ key: 'main' }, { $set: parsed }, { upsert: true, new: true, runValidators: true });
    await audit(actor, 'update', entity, row._id);
    return row;
  }
  const old = await cfg.model.findById(id).lean();
  if (!old)
    throw new HttpError(404, 'Record not found');
  if (['services', 'products'].includes(entity) && parsed.slug !== old.slug)
    throw new HttpError(409, 'The slug cannot be changed after creation.');
  if (entity === 'categories' && (parsed.name !== old.name || parsed.type !== old.type) && await (old.type === 'service' ? Service : Product).exists({ category: old.name }))
    throw new HttpError(409, 'A category in use cannot be renamed or moved.');
  if (entity === 'products' && parsed.sku !== old.sku)
    throw new HttpError(409, 'The SKU cannot be changed after creation.');
  const filter = { _id: id, updatedAt: old.updatedAt };
  if (entity === 'products' && body.expectedStock !== old.stock)
    throw new HttpError(409, 'Stock changed. Reload before editing.');
  const row = await cfg.model.findOneAndUpdate(filter, { $set: parsed }, { new: true, runValidators: true });
  if (!row)
    throw new HttpError(409, 'Record changed. Reload and retry.');
  await audit(actor, 'update', entity, id);
  return row;
}

export async function adminDelete(entity, id, actor) {
  await connectDB();
  if (!['services', 'products', 'categories', 'reviews'].includes(entity))
    throw new HttpError(405, 'Resource cannot be removed');
  const cfg = entities[entity];
  if (entity === 'categories') {
    const cat = await Category.findById(id).lean();
    if (!cat)
      throw new HttpError(404, 'Category not found');
    if (await (cat.type === 'service' ? Service : Product).exists({ category: cat.name }))
      throw new HttpError(409, 'Category is in use');
  }
  const row = ['services', 'products'].includes(entity) ? await cfg.model.findByIdAndUpdate(id, { $set: { status: 'archived' } }, { new: true }) : await cfg.model.findByIdAndDelete(id);
  if (!row)
    throw new HttpError(404, 'Record not found');
  await audit(actor, 'archive/delete', entity, id);
  return { ok: true };
}
