import dotenv from 'dotenv';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/database';
import { initFirebaseAdmin } from './config/firebase';
import routes from './routes';
import { errorHandler, notFound } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const corsOrigin = (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
  if (!origin) return callback(null, true);
  const allowed = process.env.FRONTEND_URL || 'http://localhost:3000';
  if (origin === allowed || origin === 'http://localhost:3000') return callback(null, true);
  // Allow Vercel production + preview URLs
  if (/^https:\/\/[\w-]+\.vercel\.app$/.test(origin)) return callback(null, true);
  callback(new Error(`CORS blocked: ${origin}`));
};

app.use(cors({ origin: corsOrigin, credentials: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDatabase();
    initFirebaseAdmin();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 ClinicX AI Backend running on port ${PORT}`);
      console.log(`📡 API: /api`);
    });
  } catch (error) {
    console.error('❌ Server failed to start:', error);
    process.exit(1);
  }
};

startServer().catch((error) => {
  console.error('❌ Unhandled startup error:', error);
  process.exit(1);
});

export default app;
