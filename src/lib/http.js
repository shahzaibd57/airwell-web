import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { connectDB } from './db.js';
import { RateLimit } from '../models/index.js';
import { createHash } from 'node:crypto';

export class HttpError extends Error {
    constructor(status, message, code = 'REQUEST_FAILED') {
  super(message);
  this.status = status;
  this.code = code;
}
}
export const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export function assertOrigin(req) {
  const origin = req.headers.get('origin');
  const allowed = process.env.APP_URL ? new URL(process.env.APP_URL).origin : new URL(req.url).origin;
  if (origin !== allowed)
    throw new HttpError(403, 'Invalid request origin', 'ORIGIN');
}

export async function readJson(req) {
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    throw new HttpError(415, 'Use application/json');
  const raw = await req.text();
  if (Buffer.byteLength(raw) > 64 * 1024)
    throw new HttpError(413, 'Request too large');
  try {
    return JSON.parse(raw);
  }
catch {
    throw new HttpError(400, 'Invalid JSON');
  }
}

export async function limit(req, bucket, max = 20, minutes = 15, identity = '') {
  await connectDB();
  const ip = process.env.TRUST_PROXY === 'true' ? (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() : 'shared';
  const period = minutes * 60000;
  const now = Date.now();
  const key = createHash('sha256').update(`${bucket}:${ip}:${identity}:${Math.floor(now / period)}`).digest('hex');
  let row;
  try {
    row = await RateLimit.findOneAndUpdate({ key }, {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date((Math.floor(now / period) + 1) * period) }
    }, { upsert: true, new: true });
  }
catch (e) {
    if (e.code !== 11000)
      throw e;
    row = await RateLimit.findOneAndUpdate({ key }, { $inc: { count: 1 } }, { new: true });
  }
  if (!row || row.count > max)
    throw new HttpError(429, 'Too many requests. Try again later.', 'RATE_LIMIT');
}

export function route(fn) {
  return async (...args) => {
    try {
      return await fn(...args);
    }
catch (e) {
      if (e instanceof ZodError)
        return json({
          error: {
            code: 'VALIDATION',
            message: 'Please check the submitted fields.',
            fieldErrors: e.flatten().fieldErrors
          }
        }, 400);
      if (e instanceof HttpError)
        return json({ error: { code: e.code, message: e.message } }, e.status);
      if (e.code === 11000)
        return json({ error: { code: 'CONFLICT', message: 'This record already exists.' } }, 409);
      if (e.name === 'CastError')
        return json({ error: { code: 'INVALID_ID', message: 'Invalid record ID.' } }, 400);
      console.error('[Airwell]', e.name, e.code || '');
      return json({
        error: { code: 'SERVER', message: 'Service temporarily unavailable. Please try again.' }
      }, 503);
    }
  };
}

export function requireDB() {
  if (!process.env.MONGODB_URI)
    throw new HttpError(503, 'Database not configured. Catalog preview only.', 'PREVIEW');
}
