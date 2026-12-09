import { route, json, assertOrigin, readJson, requireDB } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { adminUpdate, adminDelete } from '@/server/admin';
export const PATCH = route(async (req, { params }) => {
  assertOrigin(req);
  requireDB();
  const actor = await requireAdmin();
  const { entity, id } = await params;
  return json(await adminUpdate(entity, id, await readJson(req), actor.email));
});
export const DELETE = route(async (req, { params }) => {
  assertOrigin(req);
  requireDB();
  const actor = await requireAdmin();
  const { entity, id } = await params;
  return json(await adminDelete(entity, id, actor.email));
});
