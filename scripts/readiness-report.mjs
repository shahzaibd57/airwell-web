import mongoose from 'mongoose';
import { connectDB } from '../src/lib/db.js';
import { defaultSettings } from '../src/lib/catalog.js';
import { getBusinessReadiness } from '../src/lib/business.js';
import { getEmailConfiguration } from '../src/lib/email-config.js';

const blockers = [];
const addBlocker = message => blockers.push(message);

const appUrl = process.env.APP_URL || '';
let appHost = 'not configured';
let productionUrlReady = false;
try {
  const parsed = new URL(appUrl);
  appHost = parsed.host;
  productionUrlReady = parsed.protocol === 'https:'
    && !['localhost', '127.0.0.1', '::1'].includes(parsed.hostname);
} catch {}
console.log(`Public URL: ${appHost} (${productionUrlReady ? 'production HTTPS' : 'not production-ready'})`);
if (!productionUrlReady) addBlocker('Set APP_URL to the real HTTPS production domain.');

const authSecretReady = Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32);
console.log(`Authentication secret: ${authSecretReady ? 'configured' : 'missing or too short'}`);
if (!authSecretReady) addBlocker('Set a strong AUTH_SECRET before deployment.');

const email = getEmailConfiguration();
console.log(`Email: ${email.ready ? 'configured' : 'incomplete'}; test mode ${email.testMode ? 'ON' : 'OFF'}`);
if (email.problems.length) {
  console.log(`Email configuration issues: ${email.problems.join(', ')}`);
  addBlocker('Complete the listed email configuration items.');
}
if (email.testMode) addBlocker('Disable email test mode only after verifying a production sender and recipient.');

let settings = { ...defaultSettings };
if (!process.env.MONGODB_URI) {
  console.log('Database: not configured (preview only; no live writes are available).');
  addBlocker('Configure a production database before enabling bookings or checkout.');
} else {
  try {
    await connectDB();
    const db = mongoose.connection.db;
    const hello = await db.admin().command({ hello: 1 });
    const replicaSetReady = typeof hello.setName === 'string' && hello.setName.length > 0;
    console.log(`Mongo transactions: ${replicaSetReady ? 'replica set detected' : 'replica set not confirmed'}`);
    if (!replicaSetReady) addBlocker('Use a MongoDB replica set for transactional checkout and stock operations.');

    const savedSettings = await db.collection('settings').findOne({ key: 'main' });
    if (savedSettings) settings = { ...settings, ...savedSettings };

    const [publishedServices, publishedProducts] = await Promise.all([
      db.collection('services').countDocuments({ status: 'published' }),
      db.collection('products').countDocuments({ status: 'published' })
    ]);
    console.log(`Catalog: ${publishedServices} published services and ${publishedProducts} published products.`);
    if (publishedServices || publishedProducts) {
      addBlocker('Owner must confirm published catalog names, claims, prices, stock, specifications and images are accurate.');
    }
  } catch {
    console.log('Database: connection or read-only checks failed (details omitted).');
    addBlocker('Verify that the configured database is reachable and credentials are valid.');
  }
}

const readiness = getBusinessReadiness(settings);
console.log(`Business settings: ${readiness.missing.length ? `incomplete (${readiness.missing.join(', ')})` : 'complete'}`);
console.log(`Bookings: ${readiness.bookingsReady ? 'ready' : 'blocked'}; checkout: ${readiness.checkoutReady ? 'ready' : 'blocked'}`);
if (!readiness.bookingsReady || !readiness.checkoutReady) {
  addBlocker('Complete verified business settings and approved, placeholder-free policies; keep flows disabled until ready.');
}

console.log('Infrastructure: scheduler, monitoring, backups and HTTPS cookie behavior require deployment verification.');
addBlocker('Verify production scheduler, monitoring, backups and HTTPS cookie behavior with the hosting provider.');
console.log(blockers.length ? `\nNOT READY: ${blockers.length} launch blocker(s).` : '\nREADY: no configured launch blockers detected.');
for (const blocker of blockers) console.log(`- ${blocker}`);

if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
process.exitCode = blockers.length ? 1 : 0;
