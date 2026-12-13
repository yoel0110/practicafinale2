# Practica Final DevOps — CI/CD con GitHub Actions

Aplicacion web **Hola Mundo** en Node.js/Express con pipeline completo:

```
push a main
   │
   ├─ 1. Instalar dependencias (npm ci)
   ├─ 2. Ejecutar pruebas unitarias (Jest + Supertest)
   ├─ 3. Build + push de la imagen a Docker Hub
   └─ 4. Deploy en produccion (Render) + smoke test
```

**Aplicacion en produccion:** https://practicafinale2-latest.onrender.com

**Imagen en Docker Hub:** https://hub.docker.com/r/yoel4devs/practicafinale2

## Estructura

```
.
├── .github/workflows/ci-cd.yml   # Pipeline CI/CD
├── src/
│   ├── app.js                    # Aplicacion Express (rutas)
│   └── server.js                 # Arranque del servidor + graceful shutdown
├── tests/
│   ├── app.test.js               # Pruebas de rutas
│   └── server.test.js            # Prueba de integracion del servidor
├── Dockerfile                    # Imagen multi-stage, usuario sin privilegios
├── render.yaml                   # Blueprint de Render (imagen de Docker Hub)
└── package.json
```

## Endpoints

| Metodo | Ruta         | Respuesta                                  |
|--------|--------------|--------------------------------------------|
| GET    | `/`          | Pagina HTML "Hola Mundo 👋"                |
| GET    | `/api/hello` | `{ message, service, timestamp }` (JSON)   |
| GET    | `/health`    | `{ status: "ok", uptime }` (health check)  |

## 1. Ejecutar en local

Requisitos: Node.js 20+.

```bash
npm install
npm test          # pruebas unitarias
npm start         # http://localhost:3000
```

## 2. Ejecutar con Docker

```bash
docker build -t practicafinale2 .
docker run -p 3000:3000 practicafinale2
# http://localhost:3000
```

## 3. Pipeline de GitHub Actions

Archivo: `.github/workflows/ci-cd.yml`

| Job               | Cuando se ejecuta                  | Que hace                                                        |
|-------------------|------------------------------------|-----------------------------------------------------------------|
| `test`            | push y pull request                | `npm ci`, `npm test -- --coverage`, sube el reporte de coverage |
| `build-and-push`  | push a `main` (o manual)           | Buildx + login Docker Hub + push `latest` y `sha-<commit>`      |
| `deploy`          | despues de `build-and-push`        | POST al deploy hook de Render + smoke test de `/health`         |

Los jobs estan encadenados con `needs`, por lo que **el deploy solo ocurre si las pruebas pasan y la imagen se publica correctamente**.

### Secrets y variables a configurar

En GitHub → **Settings → Secrets and variables → Actions**:

| Tipo     | Nombre                    | Valor                                                        |
|----------|---------------------------|--------------------------------------------------------------|
| Secret   | `DOCKERHUB_USERNAME`      | Tu usuario de Docker Hub (`yoel4devs`)                        |
| Secret   | `DOCKERHUB_TOKEN`         | Access Token de Docker Hub (no tu contrasena)                |
| Secret   | `RENDER_DEPLOY_HOOK_URL`  | URL del deploy hook del servicio en Render                   |
| Variable | `PRODUCTION_URL`          | URL publica de la app (`https://practicafinale2-latest.onrender.com`) |

### Crear el token de Docker Hub

1. Docker Hub → **Account Settings → Personal access tokens → Generate new token** (permisos Read & Write).
2. Guardarlo como secret `DOCKERHUB_TOKEN`.

### Crear el deploy hook de Render

1. En Render, crear/abrir el servicio y copiar la **Deploy Hook URL** (Settings → Deploy Hook).
2. Guardarla como secret `RENDER_DEPLOY_HOOK_URL`.
3. El pipeline hace `POST` a esa URL despues de publicar la imagen; Render vuelve a desplegar la imagen `:latest`.

## 4. Publicar en Render (produccion)

El archivo `render.yaml` define un **Web Service de tipo imagen** que consume directamente la imagen de Docker Hub:

```yaml
services:
  - type: web
    name: practicafinale2
    runtime: image
    image:
      url: docker.io/yoel4devs/practicafinale2:latest
    plan: free
    healthCheckPath: /health
```

Pasos:

1. Subir este repositorio a GitHub.
2. En Render: **New → Blueprint** y seleccionar el repositorio (o crear manualmente un **Web Service → Deploy an existing image** con `docker.io/yoel4devs/practicafinale2:latest`).
3. Copiar la Deploy Hook URL y configurarla en GitHub (ver tabla anterior).
4. Hacer push a `main`: el pipeline prueba, publica la imagen y dispara el deploy.

> La primera vez, el servicio de Render necesita que la imagen exista en Docker Hub, por lo que conviene ejecutar el workflow (`workflow_dispatch`) o hacer el primer push antes de crear el servicio.

## 5. Verificar que todo funciona

- **GitHub Actions**: pestaña *Actions* → workflow **CI/CD Pipeline** en verde.
- **Docker Hub**: tags `latest` y `sha-<commit>` actualizados.
- **Render**: deploy en estado *Live*.
- **Produccion**:

```bash
curl https://TU-APP.onrender.com/health
# {"status":"ok","uptime":...}
```

## 6. Solucion de problemas

### `Username and password required` en el login de Docker Hub

Los secrets `DOCKERHUB_USERNAME` y `DOCKERHUB_TOKEN` no existen o estan vacios.
Configuralos en *Settings → Secrets and variables → Actions*.

### `401 Unauthorized: access token has insufficient scopes`

El token de Docker Hub es de solo lectura. Crea un **Personal access token** con
permisos **Read & Write** y actualiza el secret:

```bash
gh secret set DOCKERHUB_TOKEN
```

### El job `deploy` falla con `Falta el secret RENDER_DEPLOY_HOOK_URL`

El pipeline publica la imagen pero no puede avisar a Render. Copia la
**Deploy Hook URL** del servicio (Settings → Deploy Hook) y guardala:

```bash
gh secret set RENDER_DEPLOY_HOOK_URL
```

### La imagen se publica pero Render sigue mostrando la version anterior

Render solo descarga la imagen `:latest` cuando recibe el deploy hook. Verifica
que el hook sea del servicio correcto y que el servicio use la imagen
`docker.io/yoel4devs/practicafinale2:latest`.

## Notas

- El `Dockerfile` usa build multi-stage, `npm ci --omit=dev`, usuario `node` (no root) y un `HEALTHCHECK`.
- El servidor escucha en `0.0.0.0` y usa `process.env.PORT`, requisito de Render.
- `npm ci` requiere `package-lock.json`, ya incluido en el repositorio.
- Los pull requests solo ejecutan las pruebas (no publican imagen ni despliegan).
