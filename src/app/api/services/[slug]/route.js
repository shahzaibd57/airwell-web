import { getItem } from '@/server/catalog';
import { route, json, HttpError } from '@/lib/http';
import { slugSchema } from '@/lib/validation';
export const GET = route(async (_req, { params }) => {
  const item = await getItem('services', slugSchema.parse((await params).slug));
  if (!item)
    throw new HttpError(404, 'Not found');
  return json(item);
});
