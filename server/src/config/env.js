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
  clientUrl: (process.env.CLIENT_URL || 'https://preethiplayfulmind.netlify.app').split(',')[0].trim().replace(/\/$/, ''),
  clientOrigins: [
    ...new Set([
      ...(process.env.CLIENT_URL || 'https://preethiplayfulmind.netlify.app,http://localhost:5173,http://localhost:5174')
        .split(',')
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean),
      'https://preethiplayfulmind.netlify.app',
      'http://localhost:5173',
      'http://localhost:5174'
    ])
  ],
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  adminApiKey: process.env.ADMIN_API_KEY || '',
  adminUsername: (process.env.ADMIN_USERNAME || 'preethiadmin').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'PreethiPlayful@2026Secure',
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
  resendApiKey: process.env.RESEND_API_KEY || '',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@example.com',
  contactFrom: process.env.CONTACT_FROM_EMAIL || "Preethi's Playful Minds <noreply@example.com>",
  facebookUrl: process.env.FACEBOOK_URL || '',
  instagramUrl: process.env.INSTAGRAM_URL || '',
  contactEmail: process.env.CONTACT_EMAIL || process.env.ADMIN_EMAIL || '',
  phoneNumber: process.env.PHONE_NUMBER || ''
};
