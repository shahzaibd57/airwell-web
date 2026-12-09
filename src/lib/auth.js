import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { connectDB } from './db.js';
import { User } from '../models/index.js';
import { HttpError } from './http.js';
const cookieName = 'airwell_admin';

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32 || s.startsWith('REPLACE_'))
    throw new HttpError(503, 'Authentication is not configured');
  return new TextEncoder().encode(s);
}

export async function signSession(user) {
  return new SignJWT({ version: user.authVersion }).setProtectedHeader({ alg: 'HS256' }).setIssuer('airwell').setAudience('admin').setSubject(String(user._id)).setIssuedAt().setExpirationTime('8h').sign(key());
}

export async function session() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token)
    return null;
  try {
    const { payload } = await jwtVerify(token, key(), { issuer: 'airwell', audience: 'admin', algorithms: ['HS256'] });
    await connectDB();
    const user = await User.findById(payload.sub).lean();
    return user?.active && user.role === 'admin' && user.authVersion === payload.version ? user : null;
  }
catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await session();
  if (!user)
    throw new HttpError(401, 'Please sign in', 'UNAUTHORIZED');
  return user;
}

export function setSession(response, token) {
  response.cookies.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 8 * 3600
  });
  return response;
}

export function clearSession(response) {
  response.cookies.set(cookieName, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0
  });
  return response;
}

export async function orderToken(reference) {
  return new SignJWT({ reference }).setProtectedHeader({ alg: 'HS256' }).setIssuer('airwell').setAudience('receipt').setExpirationTime('1d').sign(key());
}

export async function checkOrderToken(token, reference) {
  try {
    const { payload } = await jwtVerify(token, key(), { issuer: 'airwell', audience: 'receipt', algorithms: ['HS256'] });
    return payload.reference === reference;
  }
catch {
    return false;
  }
}
