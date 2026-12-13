const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

/**
 * Arranca el servidor HTTP y registra el apagado graceful
 * (Render/Docker envian SIGTERM al reiniciar el contenedor).
 */
function startServer(port = PORT, host = HOST) {
  const server = createApp().listen(port, host, () => {
    console.log(`Servidor escuchando en http://${host}:${port}`);
  });

  function shutdown(signal) {
    console.log(`Recibida senal ${signal}, cerrando servidor...`);
    server.close(() => process.exit(0));
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
