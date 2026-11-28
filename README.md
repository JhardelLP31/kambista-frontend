# Kambista Frontend — Plataforma de Cambio de Divisas (USD / PEN)

Aplicación web SPA desarrollada con **Vue 3**, **TypeScript**, **Vite**, **Pinia**, **Vue Router** y **Tailwind CSS v4** para el registro e inicio de sesión de usuarios, visualización en vivo del tipo de cambio SUNAT, ejecución de cambios entre `USD` y `PEN` y consulta paginada del historial de operaciones por rango de fechas y rol.

---

## 📋 Requisitos previos

- **Node.js** `>= 20` (probado con `v24.19.0`)
- **npm** `>= 10` (probado con `11.17.0`)
- Backend **`kambista-backend`** ejecutándose en local (por defecto en `http://localhost:3000`)

---

## 🚀 Cómo levantar el proyecto en local

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone https://github.com/JhardelLP31/kambista-frontend.git
   cd kambista-frontend
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia el archivo de ejemplo y ajusta la URL del backend si fuera necesario:
   ```bash
   cp .env.example .env
   ```

3. **Levantar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   La aplicación quedará disponible por defecto en `http://localhost:5173`.

4. **Compilar para producción y previsualizar:**
   ```bash
   npm run build
   npm run preview
   ```

---

## 🔐 Variables de entorno (`.env.example`)

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_BASE_URL` | URL base de la API backend (sin `/` final) | `http://localhost:3000` |
| `VITE_EXCHANGE_RATE_POLL_MS` | Intervalo de sincronización automática del tipo de cambio en milisegundos | `30000` |

---

## 🖥️ Funcionalidades implementadas

### Autenticación y navegación protegida
- **Registro (`/register`):** Validación en cliente de `nombre` (2–100 caracteres), `email` válido y `password` (6–72 caracteres), con manejo de conflictos (`409`).
- **Inicio de sesión (`/login`):** Toggle de visibilidad de contraseña, manejo de avisos tras registro o expiración de sesión, protección contra *Open Redirect* en `?redirect=` y mensajes claros de error (`401`, `429`, errores de red).
- **Route Guards:** Las rutas de negocio (`/exchange`, `/history`) redirigen a `/login` si no hay sesión activa; las rutas de invitados (`/login`, `/register`) redirigen a `/exchange` si el usuario ya inició sesión.
- **Cierre de sesión global:** Botón persistente en la barra superior de todas las pantallas protegidas.

### Cambio de divisas en vivo (`/exchange`)
- **Cotización SUNAT en tiempo real:** Consulta `GET /v1/exchange-rate/latest` con refresco automático cada 30 segundos, botón manual de actualización y manejo diferenciado de estado de carga, error o `404` (cotización aún no disponible).
- **Calculadora interactiva:**
  - Selección independiente de moneda origen/destino (`USD` / `PEN`) más botón de intercambio rápido (`USD ↔ PEN`).
  - Vista previa instantánea replicando la regla del servidor (`USD → PEN` usa `venta`, `PEN → USD` usa `compra`).
  - Validaciones obligatorias: campos vacíos, monedas distintas, monto `> 0`, máximo **2 decimales** y máximo **7 dígitos enteros** (`9,999,999.99`).
  - Comprobante visual de la operación ejecutada con acceso directo al historial.

### Historial de transacciones (`/history`)
- **Filtro por rango de fechas:** Selectores `startDate` / `endDate` con atajos (`Hoy`, `Últimos 7 días`, `Este mes`) y validación local (`startDate <= endDate`).
- **Corrección de zona horaria local (`UTC-5`):** Los límites `YYYY-MM-DD` se convierten a timestamps ISO correspondientes a `00:00:00.000` y `23:59:59.999` en la hora local del usuario, evitando que operaciones nocturnas caigan en el día UTC siguiente.
- **Paginación y soporte por rol:** Envía `page` y `limit` (`10`, `20`, `50`) usando la respuesta `{ data, meta }`. Si el usuario autenticado tiene `rol === 'admin'`, consulta `GET /v1/users` y habilita un selector amigable de clientes (`Nombre — email`) para filtrar por `userId` sin digitar IDs manualmente.

---

## 🧪 Pruebas, linter y verificación

```bash
# Pruebas unitarias y de componentes (Vitest + @vue/test-utils)
npm test

# Modo watch durante desarrollo
npm run test:watch

# Verificación estricta de tipos (vue-tsc + tsc)
npm run typecheck

# Linter (oxlint)
npm run lint

# Build completo de producción (incluye typecheck)
npm run build
```

---

## 🏛️ Arquitectura y decisiones técnicas

### 1. Vue 3 + Vite SPA frente a Nuxt SSR
Toda la lógica de negocio vive detrás de autenticación JWT, por lo que no se requiere indexación SEO en rutas privadas y el backend ya expone autenticación stateless `Authorization: Bearer` con `access_token` de vida corta (`15m`) y `refresh_token` rotativo. Elegir **Vue 3 + Vite + Pinia + Vue Router** evita la sobrecarga de un servidor intermediario (BFF), permite *code splitting* por ruta y mantiene pruebas unitarias rápidas en `happy-dom`. *(En un entorno productivo fintech, el siguiente paso natural sería mover el `refresh_token` a una cookie `HttpOnly; Secure; SameSite=Strict` emitida por el backend o un API Gateway).*

### 2. Organización modular por *features*
```text
src/
├── core/
│   ├── config/     # Lectura y saneamiento de variables VITE_*
│   ├── http/       # Cliente Axios, cola single-flight de refresh y normalizador de errores
│   ├── router/     # Vue Router y guardas de autenticación / invitados
│   ├── storage/    # Adaptador tipado con validación runtime sobre localStorage
│   └── utils/      # Formateo de divisas, fechas y límites horarios locales
├── shared/
│   ├── components/ # AppAlert, AppBadge, AppPagination
│   └── layouts/    # AuthLayout y AppShellLayout (navbar persistente)
└── features/
    ├── auth/       # Store Pinia, servicios, validaciones puras y vistas Login/Register
    ├── exchange/   # Composables (useExchangeRate, useCurrencyExchange), validaciones y calculadora
    └── history/    # Composable (useTransactionHistory), filtros por rol, tabla y paginación
```

### 3. Cola *single-flight* para rotación de `refresh_token`
El backend rota e invalida el `refresh_token` anterior en cada llamada a `POST /v1/auth/refresh`. Para evitar condiciones de carrera cuando dos peticiones simultáneas reciben `401`, [`src/core/http/http-client.ts`](src/core/http/http-client.ts) comparte una única promesa activa (`activeRefreshPromise`), ejecuta exactamente **una** renovación usando una instancia Axios separada (`refreshClient`) y reintenta todas las peticiones en cola con el nuevo token. Además, utiliza `registerHttpSessionHooks` para sincronizarse con Pinia sin crear dependencias circulares.

### 4. Normalización centralizada de errores
[`src/core/http/api-error.ts`](src/core/http/api-error.ts) traduce el formato uniforme del backend (`AllExceptionsFilter`, donde `message` puede llegar como `string` o `string[]`), errores de red sin respuesta y límites `429 Too Many Requests` en una clase `ApiError` predecible para todos los composables y vistas.
