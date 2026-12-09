import { route, json, assertOrigin } from '@/lib/http';
import { clearSession } from '@/lib/auth';
export const POST = route(async (req) => {
  assertOrigin(req);
  return clearSession(json({ ok: true }));
});
