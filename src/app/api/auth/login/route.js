import bcrypt from 'bcryptjs';
import { route, json, assertOrigin, readJson, limit, requireDB, HttpError } from '@/lib/http';
import { loginSchema } from '@/lib/validation';
import { connectDB } from '@/lib/db';
import { User } from '@/models';
import { signSession, setSession } from '@/lib/auth';
export const POST = route(async (req) => {
  assertOrigin(req);
  requireDB();
  const input = loginSchema.parse(await readJson(req));
  await limit(req, 'login-ip', 30, 15);
  await limit(req, 'login-email', 8, 15, input.email);
  await connectDB();
  const user = await User.findOne({ email: input.email, active: true, role: 'admin' }).select('+passwordHash');
  if (!user || !await bcrypt.compare(input.password, user.passwordHash))
    throw new HttpError(401, 'Invalid email or password');
  return setSession(json({ ok: true }), await signSession(user));
});
