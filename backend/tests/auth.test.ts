import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import express from 'express';
import cors from 'cors';
import routes from '../src/routes';
import { errorHandler } from '../src/middleware/errorHandler';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

describe('Auth API', () => {
  beforeAll(async () => {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clinicx_test';
    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it('GET /api/health should return success', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/auth/firebase should reject missing token', async () => {
    const res = await request(app).post('/api/auth/firebase').send({});
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/firebase should reject invalid token', async () => {
    const res = await request(app)
      .post('/api/auth/firebase')
      .send({ idToken: 'invalid-token' });
    expect([401, 503]).toContain(res.status);
  });
});
