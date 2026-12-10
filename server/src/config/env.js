import dotenv from 'dotenv';

dotenv.config();

const required = ['MONGODB_URI', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    console.warn(`[env] Missing ${key}. Some features will not work until it is set.`);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') !== 'production',
  port: Number(process.env.PORT) || 5000,
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim(),
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  adminApiKey: process.env.ADMIN_API_KEY || '',
  adminUsername: (process.env.ADMIN_USERNAME || 'brightmindsadmin').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'BrightMinds@2026Secure',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
  },
  stripeSecret: process.env.STRIPE_SECRET_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  },
  adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',
  contactFrom: process.env.CONTACT_FROM_EMAIL || "Preethi's Playful Mind <noreply@example.com>",
  facebookUrl: process.env.FACEBOOK_URL || '',
  instagramUrl: process.env.INSTAGRAM_URL || '',
  contactEmail: process.env.CONTACT_EMAIL || process.env.ADMIN_EMAIL || '',
  phoneNumber: process.env.PHONE_NUMBER || ''
};
