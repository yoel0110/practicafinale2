const express = require("express");

function createApp() {
  const app = express();
  app.disable("x-powered-by");

  app.get("/", (req, res) => {
    res.status(200).type("html").send(`<!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Hola Mundo - DevOps</title>
          <style>
            * { box-sizing: border-box; }
            body {
              margin: 0;
              min-height: 100vh;
              display: grid;
              place-items: center;
              font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
              background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
              color: #e2e8f0;
            }
            main {
              text-align: center;
              padding: 3rem 2rem;
              border-radius: 1.5rem;
              background: rgba(255, 255, 255, 0.05);
              border: 1px solid rgba(255, 255, 255, 0.1);
              box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
            }
            h1 { font-size: clamp(2.5rem, 8vw, 5rem); margin: 0 0 1rem; }
            p { color: #94a3b8; margin: 0.5rem 0; }
            code {
              background: #0f172a;
              padding: 0.2rem 0.5rem;
              border-radius: 0.4rem;
              color: #38bdf8;
            }
          </style>
        </head>
        <body>
          <main>
            <h1>Hola Mundo 👋</h1>
            <p>Aplicacion desplegada con CI/CD</p>
            <p><code>GitHub Actions → Docker Hub → Render</code></p>
          </main>
        </body>
      </html>`
    );
  });

  app.get("/api/hello", (req, res) => {
    res.status(200).json({
      message: "Hola Mundo",
      service: "practicafinale2",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", uptime: process.uptime() });
  });

  app.use((req, res) => {
    res.status(404).json({ error: "Not Found", path: req.originalUrl });
  });

  return app;
}

module.exports = { createApp };
