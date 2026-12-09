import { route, json, assertOrigin, readJson, requireDB, limit } from '@/lib/http';
import { requireAdmin, setSession } from '@/lib/auth';
import { accountChangeSchema } from '@/lib/account-validation';
import { updateAdminAccount } from '@/server/account';

export const runtime = 'nodejs';

export const GET = route(async () => {
  const user = await requireAdmin();
  return json({ email: user.email });
});

export const PATCH = route(async request => {
  assertOrigin(request);
  const actor = await requireAdmin();
  requireDB();
  await limit(request, 'admin-account-change', 5, 15, String(actor._id));
  const input = accountChangeSchema.parse(await readJson(request));
  const result = await updateAdminAccount(actor, input);

  return setSession(json({
    email: result.email,
    message: 'Login details saved in MongoDB. Other sessions have been signed out.'
  }), result.token);
});
