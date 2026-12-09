import { route, json, assertOrigin, readJson, requireDB, limit } from '@/lib/http';
import { itemsSchema } from '@/lib/validation';
import { quote } from '@/server/orders';
export const POST = route(async (req) => {
  assertOrigin(req);
  requireDB();
  const items = itemsSchema.parse((await readJson(req)).items);
  await limit(req, 'cart', 60, 15);
  return json(await quote(items));
});
