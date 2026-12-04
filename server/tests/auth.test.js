import request from 'supertest';
import app from '../src/app.js';

describe('Auth & Health API Tests', () => {
  test('GET /api/health should return online status and metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('online');
    expect(res.body).toHaveProperty('database');
    expect(res.body).toHaveProperty('uptimeSeconds');
  });

  test('POST /api/auth/login should reject empty credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/refresh should reject missing refresh token', async () => {
    const res = await request(app).post('/api/auth/refresh').send({});
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/logout should clear access and refresh cookies', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    const setCookies = res.headers['set-cookie'] || [];
    expect(setCookies.some((c) => c.startsWith('accessToken='))).toBe(true);
    expect(setCookies.some((c) => c.startsWith('refreshToken='))).toBe(true);
  });

  test('GET /api/auth/me should reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
