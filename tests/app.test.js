const request = require('supertest');
const { createApp } = require('../src/app');

describe('Aplicacion Hola Mundo', () => {
  const app = createApp();

  test('GET / responde 200 y muestra "Hola Mundo"', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/text\/html/);
    expect(response.text).toContain('Hola Mundo');
  });

  test('GET /api/hello responde JSON con el mensaje esperado', async () => {
    const response = await request(app).get('/api/hello');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toMatchObject({
      message: 'Hola Mundo',
      service: 'practicafinale2',
    });
    expect(response.body.timestamp).toEqual(expect.any(String));
  });

  test('GET /health responde con estado ok', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(typeof response.body.uptime).toBe('number');
  });

  test('una ruta inexistente responde 404', async () => {
    const response = await request(app).get('/no-existe');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Not Found', path: '/no-existe' });
  });
});
