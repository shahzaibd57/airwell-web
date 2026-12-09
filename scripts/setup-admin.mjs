// Create an administrator without adding sample services, products or prices.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../src/lib/db.js';
import { User, Settings } from '../src/models/index.js';
import { defaultSettings } from '../src/lib/catalog.js';

function readAdminCredentials() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.AUTH_SECRET;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Add a valid ADMIN_EMAIL to .env.local.');
  }
  if (!password || password.length < 12 || Buffer.byteLength(password) > 72 || password.startsWith('REPLACE_')) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters and at most 72 bytes.');
  }
  if (!secret || secret.length < 32 || secret.startsWith('REPLACE_')) {
    throw new Error('Add a generated AUTH_SECRET of at least 32 characters.');
  }
  const appUrl = process.env.APP_URL;
  if (!appUrl || !/^https?:$/.test(new URL(appUrl).protocol)) {
    throw new Error('Set APP_URL to the website origin, such as http://localhost:3000.');
  }

  return { email, password };
}

async function setupAdmin() {
  const { email, password } = readAdminCredentials();
  await connectDB();
  await User.init();
  await Settings.init();

  const existingUser = await User.findOne({ email }).lean();
  if (existingUser) {
    if (!existingUser.active || existingUser.role !== 'admin') {
      throw new Error('This account exists but is not an active administrator. No changes were made.');
    }
    console.log('Administrator already exists. Its password was not changed.');
  } else {
    // The setup file must not recreate an old login after its email was changed.
    if (await User.exists({ role: 'admin' })) {
      throw new Error('An administrator already exists with another email. Use Account & security to change login details. No new account was created.');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ email, passwordHash, role: 'admin', active: true });
    console.log('Administrator account created successfully.');
  }

  await Settings.updateOne(
    { key: 'main' },
    { $setOnInsert: { ...defaultSettings, key: 'main' } },
    { upsert: true }
  );

  console.log(`Connected database: ${mongoose.connection.name}`);
  console.log('Business settings initialized if missing. Existing settings were preserved.');
  console.log('No sample catalog records were added. Open /admin/login to sign in.');
}

try {
  await setupAdmin();
} catch (error) {
  // Do not print connection strings, passwords or other secret values.
  const isSetupError = error.constructor === Error;
  console.error(isSetupError ? error.message : `Setup failed (${error.name}). Check your database connection.`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
