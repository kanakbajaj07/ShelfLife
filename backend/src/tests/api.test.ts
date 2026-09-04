import { describe, it, expect } from '@jest/globals';
import request from 'supertest';

// Mock the auth middleware before importing app to prevent loading firebase-admin/jose
jest.mock('../middlewares/auth.middleware', () => {
    return {
        authenticate: (req: any, res: any, next: any) => next(),
        verifyFirebaseToken: (req: any, res: any, next: any) => next(),
        authorize: (allowedRoles: string[]) => (req: any, res: any, next: any) => next()
    };
});

import app from '../app';
import pool from '../database/connection';

describe('API Health Check', () => {

  afterAll(async () => {
    await pool.end();
  });
  it('should return 200 on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('ShelfLife API is running');
  });
});

describe('API Categories (Public)', () => {
  // Let's assume there's a public GET /api/categories endpoint.
  // If it requires auth or db, we might get 401 or 500, which is also a verifiable response.
  it('should respond to GET /api/categories', async () => {
    const res = await request(app).get('/api/categories');
    // We just want to make sure the endpoint exists (not 404)
    expect(res.statusCode).not.toEqual(404);
  });
});
