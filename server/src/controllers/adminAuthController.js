import bcrypt from 'bcryptjs';
import { AdminUser } from '../models/AdminUser.js';
import { signAdminToken } from '../middleware/auth.js';

export async function login(req, res, next) {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const admin = await AdminUser.findOne({ username });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const token = signAdminToken(admin);
    res.json({ token, username: admin.username });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ username: req.admin.username, role: 'admin' });
}

export async function updateCredentials(req, res, next) {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const currentPassword = String(req.body.currentPassword || '');

    if (!username || !password || !currentPassword) {
      return res.status(400).json({ message: 'Current password, new username and new password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }

    const admin =
      (req.admin?.sub && (await AdminUser.findById(req.admin.sub))) || (await AdminUser.findOne());
    if (!admin) {
      return res.status(404).json({ message: 'Admin user not found' });
    }

    const ok = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const taken = await AdminUser.findOne({ username, _id: { $ne: admin._id } });
    if (taken) {
      return res.status(409).json({ message: 'That username is already in use' });
    }

    admin.username = username;
    admin.passwordHash = await bcrypt.hash(password, 12);
    await admin.save();

    const token = signAdminToken(admin);
    res.json({ token, username: admin.username, message: 'Admin login updated' });
  } catch (error) {
    next(error);
  }
}
