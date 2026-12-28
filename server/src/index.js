import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import productRoutes from './routes/productRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import downloadRoutes from './routes/downloadRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { stripeWebhook } from './controllers/paymentController.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { bootstrapAdmin } from './utils/bootstrapAdmin.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.replace(/\/$/, '');
  if (env.clientOrigins.includes(normalized)) return true;
  try {
    const host = new URL(normalized).hostname;
    if (host.endsWith('.netlify.app')) return true;
  } catch {
    return false;
  }
  return false;
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
      console.warn(`[cors] blocked origin ${origin}`);
      callback(null, false);
    },
    credentials: true
  })
);
app.use(
  morgan('dev', {
    skip: (req) => req.path === '/api/health'
  })
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300
  })
);

app.post(
  '/api/payments/stripe/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
);

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'preethi-playful-minds-api' });
});

app.use('/api/products', productRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/download', downloadRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

connectDb()
  .then(async () => {
    await bootstrapAdmin();
    const server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`API listening on port ${env.port}`);
    });
    server.keepAliveTimeout = 65_000;
    server.headersTimeout = 66_000;
  })
  .catch((error) => {
    console.error('Failed to start server', error);
    process.exit(1);
  });
