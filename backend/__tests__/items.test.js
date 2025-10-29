const request = require('supertest');
const app = require('../src/index');

describe('Items API', () => {
  test('GET /api/items returns paginated list', async () => {
    const res = await request(app).get('/api/items?page=1&pageSize=2');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('items');
    expect(res.body).toHaveProperty('total');
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items.length).toBeLessThanOrEqual(2);
    expect(res.body.total).toBeGreaterThan(0);
  });

  test('GET /api/items/:id - happy path', async () => {
    const res = await request(app).get('/api/items/1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
  });

  test('GET /api/items/:id - 404', async () => {
    const res = await request(app).get('/api/items/999999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error', 'Item not found');
  });
});