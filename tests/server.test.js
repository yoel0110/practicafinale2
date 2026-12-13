const request = require('supertest');
const { startServer } = require('../src/server');

describe('Servidor HTTP', () => {
  let server;

  beforeAll(async () => {
    server = startServer(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
  });

  afterAll(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test('expone el endpoint /health en un puerto real', async () => {
    const { port } = server.address();
    const response = await request(`http://127.0.0.1:${port}`).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
});
