import bcrypt from 'bcryptjs';
import { AdminUser } from '../models/AdminUser.js';
import { env } from '../config/env.js';

export async function bootstrapAdmin() {
  const count = await AdminUser.countDocuments();
  if (count > 0) return;

  const username = env.adminUsername;
  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  await AdminUser.create({ username, passwordHash });
  console.log(`Admin user created: ${username}`);
}
