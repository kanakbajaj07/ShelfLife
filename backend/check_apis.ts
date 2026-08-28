import request from 'supertest';
import app from './src/app';

async function checkApis() {
  console.log('Starting API checks...');
  const routes = [
    '/api/health',
    '/api/categories',
    '/api/suppliers',
    '/api/sales',
    '/api/products',
    '/api/inventory-batches',
    '/api/purchase-orders',
    '/api/dashboard',
    '/api/users',
    '/api/stores',
  ];

  for (const route of routes) {
    try {
      const res = await request(app).get(route);
      // We expect either 200 (success) or 401/403 (unauthorized/forbidden if protected)
      // 404 would mean the route doesn't exist
      if (res.statusCode !== 404) {
        console.log(`✅ [${res.statusCode}] GET ${route} is active.`);
      } else {
        console.log(`❌ [${res.statusCode}] GET ${route} NOT FOUND.`);
      }
    } catch (err: any) {
      console.log(`❌ Error testing GET ${route}:`, err.message);
    }
  }
  console.log('Done checking APIs.');
  process.exit(0);
}

checkApis();
