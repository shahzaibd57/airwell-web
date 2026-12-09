import { route, json, assertOrigin, readJson, requireDB } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { adminList, adminCreate } from '@/server/admin';
export const GET = route(async (req, { params }) => {
  requireDB();
  await requireAdmin();
  return json(await adminList((await params).entity, req));
});
export const POST = route(async (req, { params }) => {
  assertOrigin(req);
  requireDB();
  const actor = await requireAdmin();
  return json(await adminCreate((await params).entity, await readJson(req), actor.email), 201);
});
