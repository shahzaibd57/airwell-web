import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../src/lib/db.js';
import { seedServices, seedProducts, seedCategories, defaultSettings } from '../src/lib/catalog.js';
import { Service, Product, User, Category, Settings, Order, Lead, RateLimit, Review, Audit } from '../src/models/index.js';
try {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !email.includes('@') || !password || password.length < 12 || Buffer.byteLength(password) > 72 || password.startsWith('REPLACE_'))
    throw new Error('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (12+ characters, max 72 bytes).');
  await connectDB();
  await Promise.all([
    Service,
    Product,
    User,
    Category,
    Settings,
    Order,
    Lead,
    RateLimit,
    Review,
    Audit
  ].map(m => m.init()));
  for (const v of seedServices)
    await Service.updateOne({ slug: v.slug }, { $setOnInsert: v }, { upsert: true });
  for (const v of seedProducts)
    await Product.updateOne({ slug: v.slug }, { $setOnInsert: v }, { upsert: true });
  for (const v of seedCategories)
    await Category.updateOne(v, { $setOnInsert: v }, { upsert: true });
  await Settings.updateOne({ key: 'main' }, { $setOnInsert: { ...defaultSettings, key: 'main' } }, { upsert: true });
  if (!await User.exists({ email }))
    await User.create({ email, passwordHash: await bcrypt.hash(password, 12), role: 'admin', active: true });
  console.log('Seed complete. Existing records were preserved. Demo prices and stock must be reviewed before launch.');
}
catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
finally {
  await mongoose.disconnect();
}
