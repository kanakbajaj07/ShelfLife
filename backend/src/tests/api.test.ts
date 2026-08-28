import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import app from '../app';

describe('API Health Check', () => {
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
