import bcrypt from 'bcryptjs';
import { connectDb } from '../config/db.js';
import { env } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';

async function setAdmin() {
  const username = String(env.adminUsername || '').trim().toLowerCase();
  const password = String(env.adminPassword || '');

  if (!username || !password) {
    throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env first.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters.');
  }

  await connectDb();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await AdminUser.findOne();

  if (existing) {
    existing.username = username;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated existing admin login to username: ${username}`);
  } else {
    await AdminUser.create({ username, passwordHash });
    console.log(`Created admin login: ${username}`);
  }

  process.exit(0);
}

setAdmin().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
