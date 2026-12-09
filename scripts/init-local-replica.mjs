// Initialize the local single-node replica set. No application records are changed.
import mongoose from 'mongoose';
import { setTimeout } from 'node:timers/promises';

async function initializeReplicaSet() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is missing.');

  const address = new URL(uri);
  if (!['localhost', '127.0.0.1'].includes(address.hostname) || address.port !== '27017') {
    throw new Error('This script only supports local MongoDB on port 27017.');
  }

  // Direct connection also works before MongoDB has elected its first primary.
  await mongoose.connect(uri, { directConnection: true, autoIndex: false, serverSelectionTimeoutMS: 5000 });
  const admin = mongoose.connection.db.admin();
  let hello = await admin.command({ hello: 1 });

  if (hello.setName && hello.setName !== 'rs0') {
    throw new Error('A different replica set exists. No changes were made.');
  }
  if (!hello.setName) {
    await admin.command({
      replSetInitiate: { _id: 'rs0', members: [{ _id: 0, host: '127.0.0.1:27017' }] }
    });
    console.log('Local replica set initialized. Waiting for the primary.');
  }

  for (let attempt = 0; attempt < 30; attempt++) {
    hello = await admin.command({ hello: 1 });
    if (hello.setName === 'rs0' && hello.isWritablePrimary) {
      console.log('Replica set rs0 is ready and writable.');
      console.log(`Application database preserved: ${mongoose.connection.name}`);
      return;
    }
    await setTimeout(1000);
  }
  throw new Error('Primary election has not finished. Run this script again in a moment.');
}

try {
  await initializeReplicaSet();
} catch (error) {
  console.error(error.constructor === Error ? error.message : `Replica setup failed (${error.name}).`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
