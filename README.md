# FitVal

Web del gimnasio FitVal, hecha con React. Los socios ven los planes y el horario de clases, y el personal del gimnasio crea y borra clases.

Entrega React del bootcamp Full Stack Developer de The Bridge.

- **Web publicada (Netlify):** https://fitval-web-marcodemiguel.netlify.app
- **API que usa (Render):** https://api-fitval-marcodemiguel.onrender.com/api/v1 · repositorio [`api-fitval`](https://github.com/Marcobros1/api-fitval)
- **Versión con json-server (primera parte):** etiqueta [`v1-json-server`](https://github.com/Marcobros1/fitval-web/tree/v1-json-server)

```text
https://fitval-web-marcodemiguel.netlify.app  ──pide datos a──▶  https://api-fitval-marcodemiguel.onrender.com/api/v1
            (la web, Netlify)                                        (la API de NestJS, Render)
```

La API de Render usa el plan gratuito: se duerme tras 15 minutos sin uso y la primera petición puede tardar hasta un minuto. Mientras tanto, la web avisa de que el servidor se está despertando.

## Tecnologías

- React 19 + TypeScript + Vite
- Redux Toolkit y RTK Query
- React Router
- React Hook Form + Zod
- CSS Modules
- Vitest + Testing Library
- API de NestJS con PostgreSQL y JWT ([`api-fitval`](https://github.com/Marcobros1/api-fitval))
- json-server (solo en la primera parte)

## Cómo arrancarla en local

Necesitas Node.js 24 o superior.

```bash
npm install
```

Crea el archivo `.env` a partir de `.env.example`:

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Arranca primero la API de NestJS en su propio repositorio ([`api-fitval`](https://github.com/Marcobros1/api-fitval)), siguiendo su README: `docker start postgres-fitval` y `npm run start:dev`. Comprueba que `http://localhost:3000/api/v1/plans` responde.

Después, en otra terminal, la web:

```bash
npm run dev   # la web en http://localhost:5173
```

> Si cambias el `.env`, para y vuelve a arrancar `npm run dev`: las variables `VITE_` se leen al arrancar.

### Con json-server (primera parte)

La versión de la etiqueta `v1-json-server` funciona sin la API, con los datos de `db.json`. Para usarla, pon `VITE_API_URL=http://localhost:3001` en el `.env` y arranca `npm run api` y `npm run dev`, cada uno en su terminal. Si llenas `db.json` de pruebas, cópiale encima `db.initial.json`.

### Usuarios de prueba

Están en la API (en local y en Render). Los creé con `POST /api/v1/auth/register` y al staff le cambié el rol con `UPDATE users SET role = 'staff'`.

| Correo | Contraseña | Rol |
|---|---|---|
| `staff@fitval.es` | `staff1234` | staff |
| `lucia@gym.com` | `lucia1234` | member (socia) |

## Configuración publicada

| Dónde | Variable | Valor |
|---|---|---|
| Netlify | `VITE_API_URL` | `https://api-fitval-marcodemiguel.onrender.com/api/v1` |
| Render | `CORS_ORIGIN` | `https://fitval-web-marcodemiguel.netlify.app` |

Las variables `VITE_` se meten en el JavaScript al compilar: si cambias la de Netlify, hay que volver a desplegar.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca la web en modo desarrollo |
| `npm run api` | Arranca json-server con `db.json` en el puerto 3001 (primera parte) |
| `npm run build` | Comprueba los tipos y genera la web en `dist/` |
| `npm run lint` | Revisa el código con oxlint |
| `npm test` | Pasa los tests y se queda vigilando (`npx vitest run` los pasa una vez) |

## Páginas

| Ruta | Página | Quién entra |
|---|---|---|
| `/` | Planes | todos |
| `/classes` | Horario, con buscador | todos |
| `/classes/:id` | Detalle de una clase | todos |
| `/login` | Entrar | todos |
| `/register` | Crear cuenta | todos |
| `/staff` | Panel del personal | solo staff |

### Planes

![Planes](docs/capturas/01-planes.png)

### Horario buscando `yoga`

![Horario filtrado por yoga](docs/capturas/02-horario-yoga.png)

### Detalle de una clase

![Detalle de una clase](docs/capturas/03-detalle.png)

### Entrar

![Login con contraseña incorrecta](docs/capturas/04-login.png)

### Crear cuenta

![Registro con contraseña corta](docs/capturas/05-registro.png)

### Panel del personal

![Panel del personal](docs/capturas/06-panel.png)

## Tests

```bash
npx vitest run
```

11 tests en 5 ficheros: la sesión (`authSlice`), las plazas (`SpotsBadge`), los mensajes de error de la API (`getErrorMessage`), la tarjeta de plan (`PlanCard`) y la validación del registro (`RegisterPage`). El CI los pasa en cada PR.

## Respuestas

Las preguntas 1 a 9 de la entrega y el diario de errores de la Parte 5 están en [`respuestas.md`](respuestas.md).
