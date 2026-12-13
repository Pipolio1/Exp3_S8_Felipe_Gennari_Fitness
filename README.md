# Fitness Tracker — Semana 8

Aplicación React de **seguimiento de entrenamientos** con una suite completa
de **calidad de código**: pruebas unitarias con **Jest + React Testing
Library**, respuestas mock con **MSW**, linting con **oxlint** y pruebas
**End-to-End con Cypress**. La app integra una **API REST** mock para listar
los entrenamientos y una **API GraphQL** mock para consultar los ejercicios
de cada entrenamiento, con navegación implementada con **React Router**
(paquete `react-router`, que desde la versión 7 reúne las APIs de
`react-router` y `react-router-dom`).

**Demo en vivo:** https://pipolio1.github.io/Exp3_S8_Felipe_Gennari_Fitness/

## Características

- **API REST mock** (`GET /api/entrenamientos`): lista los entrenamientos
  disponibles con categoría (Cardio, Fuerza, HIIT, Flexibilidad, Core,
  Recuperación), duración en minutos y objetivos.
- **API GraphQL mock** (`POST /graphql`, operación `GetEntrenamientoDetalle`):
  una sola consulta devuelve los ejercicios del entrenamiento seleccionado,
  con series, repeticiones y calorías quemadas estimadas — el cliente define
  los campos exactos que necesita, evitando over-fetching y múltiples
  solicitudes.
- **Flujo de planificación**: el usuario elige un entrenamiento en la portada
  (o en la barra de navegación) y luego alterna entre las pestañas
  **Ejercicios** y **Resumen** (totales calculados en el cliente a partir de
  la misma respuesta GraphQL, sin nueva petición).
- Navegación con React Router: home con entrenamientos, vista por
  entrenamiento y página 404.
- Manejo de estado con `useState`/`useEffect` (hook `useFetch` y pestañas),
  indicador de carga en cada petición y estados vacíos (p. ej. Descanso
  Activo).
- Manejo de errores: códigos HTTP en REST y campo `errors` en GraphQL
  (distinguiendo errores de negocio — `extensions.code: NOT_FOUND` — de
  fallos internos recuperables), con mensajes claros, botón de reintento
  (oculto cuando el entrenamiento no existe) y opción de volver al inicio.
- Optimización: caché en memoria con expiración (5 min) y lecturas puras —
  la limpieza de entradas vencidas ocurre en las escrituras, no durante el
  render —, deduplicación de peticiones en curso, invalidación al reintentar
  y `AbortController` para cancelar peticiones obsoletas.
- Cliente HTTP común (`src/services/httpClient.js`): unifica para REST y
  GraphQL el tratamiento de errores de red, estados HTTP y JSON inválido,
  manteniendo coherentes los mensajes y la taxonomía de `ApiError`.
- Arranque robusto: si el Service Worker de MSW no se registra, se renderiza
  el componente `StartupError` (sin `innerHTML` ni handlers en línea,
  compatible con CSP), y un `AppErrorBoundary` degrada cualquier error de
  render no controlado a una pantalla de recarga.
- Interfaz responsiva: media queries para pantallas pequeñas (< 640px).

## Requisitos

- Node.js 18+

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

Abrir http://localhost:5173/Exp3_S8_Felipe_Gennari_Fitness/

## Build de producción

```bash
npm run build
```

## Desplegar en GitHub Pages

```bash
npm run deploy
```

Publica `dist/` en la rama `gh-pages`. Los mocks de MSW también funcionan en
producción, por lo que la demo responde las solicitudes REST y GraphQL sin
backend.

## Linting

El proyecto usa **oxlint** para mantener el código limpio y consistente:
detecta errores, variables sin usar y patrones problemáticos antes de ejecutar
el código (reglas en `.oxlintrc.json`).

```bash
npm run lint
```

## Pruebas unitarias con Jest + React Testing Library

La aplicación incluye pruebas unitarias con **Jest** y **React Testing
Library**, y respuestas mock con **MSW** (`setupServer` de `msw/node`) que
cubren todas las integraciones con el backend: la API REST
(`GET /api/entrenamientos`) y la API GraphQL (`POST /graphql`, operación
`GetEntrenamientoDetalle`).

```bash
npm test              # ejecuta las pruebas
npm run test:coverage # ejecuta las pruebas con reporte de cobertura
```

Cobertura actual: **100% de sentencias, funciones, líneas y ramas**
(63 pruebas en 17 suites; el mínimo exigido es 70% en sentencias, funciones
y líneas). El umbral mínimo (90%) está configurado en `jest.config.cjs`,
por lo que la cobertura se verifica en cada ejecución.

Las pruebas están organizadas en carpetas `__tests__/` junto a cada módulo:

- `services/__tests__/`: caché en memoria (TTL, invalidación, deduplicación
  y limpieza de vencidos fuera del render), API REST (éxito, 404, 500, JSON
  inválido, error de red y cancelación con `AbortError`), API GraphQL
  (éxito, entrenamiento inexistente → 404 desde `extensions.code`, fallo
  interno recuperable, error HTTP, JSON inválido, red y cancelación) y la
  recarga de ventana (`navigation.js`).
- `mocks/__tests__/handlers.test.js`: los handlers reales de MSW sin
  overrides — el catálogo REST, el detalle GraphQL de un entrenamiento, el
  entrenamiento inexistente y el fallo 500 aleatorio (con `Math.random`
  controlado).
- `hooks/__tests__/useFetch.test.jsx`: estados de carga/error/datos, reintento
  con invalidación, compartición de peticiones en curso (incluido ignorar el
  `AbortError` de una promesa compartida cancelada) y cancelación al
  desmontar.
- `components/__tests__/`: tarjetas de entrenamiento/ejercicio, panel de
  resumen (totales calculados), spinner, mensaje de error (reintento oculto
  ante 404), pantalla de arranque `StartupError`, `AppErrorBoundary` y barra
  de navegación (incluido el enlace activo según la ruta).
- `pages/__tests__/`: portada (carga, catálogo, error + reintento), detalle
  de entrenamiento (alternar pestañas Ejercicios/Resumen, estado vacío de
  Descanso Activo, entrenamiento inexistente) y página 404, además de las
  rutas de `App`.
- `main.test.jsx`: el arranque de la aplicación — montaje cuando el worker de
  MSW inicia bien y render de `StartupError` cuando no logra registrarse.

Los escenarios se controlan con `server.use()` en cada prueba, lo que las hace
deterministas a pesar del fallo 500 aleatorio que simula el mock de GraphQL.

## Pruebas E2E con Cypress

La aplicación incluye pruebas **End-to-End** con **Cypress**, que validan los
flujos completos del usuario contra el dev server de Vite con los mocks de MSW
activos en el navegador (sin backend real).

```bash
npm run test:e2e      # levanta el dev server, espera y corre Cypress headless
npm run test:e2e:open # igual, pero abre la interfaz interactiva de Cypress
```

Ambos comandos usan `scripts/cypress-e2e.mjs`: levantan Vite con
`vite --mode e2e`, esperan a que responda y luego ejecutan Cypress
(`start-server-and-test`). No hace falta abrir dos terminales. Al ser un
script de Node puro, funciona igual en Windows, Linux, macOS y CI — sin
sintaxis específica de cmd — y además limpia la variable de entorno
`ELECTRON_RUN_AS_NODE`, que de estar definida impediría arrancar Cypress.

La URL base es configurable con la variable `CYPRESS_BASE_URL`
(por defecto la subruta del dev server de Vite), lo que permite apuntar las
pruebas a otro servidor, por ejemplo un build de producción o CI:

```bash
CYPRESS_BASE_URL=https://<usuario>.github.io/Exp3_S8_Felipe_Gennari_Fitness/ npm run test:e2e
```

**Determinismo:** el mock de GraphQL simula un fallo 500 aleatorio (~10%) que
haría frágiles las pruebas E2E. En modo `e2e` ese fallo se desactiva
(`import.meta.env.MODE` en `src/mocks/handlers.js`); en desarrollo normal y en
las pruebas unitarias sigue activo.

Las 6 pruebas (`cypress/e2e/`) cubren los flujos principales:

- `home.cy.js`: carga del catálogo REST — título y las 6 tarjetas de
  entrenamiento, junto a los enlaces del navbar.
- `entrenamiento.cy.js`: navegación a Cardio Quemagrasa con sus ejercicios,
  alternancia entre las pestañas Ejercicios/Resumen sin nueva carga (datos
  en caché) y estado vacío de Descanso Activo.
- `errores.cy.js`: entrenamiento inexistente (error 404 de GraphQL, sin botón
  de reintento y con "Volver al inicio") y página 404 para rutas
  desconocidas.

## Estructura

```
src/
├── mocks/        # MSW: datos, handlers REST y GraphQL, worker
├── services/     # httpClient.js (cliente común), api.js (REST),
│                 # graphql.js (GraphQL), cache.js (caché), navigation.js
├── hooks/        # useFetch: estados de carga/error, caché y reintento
├── components/   # Navbar, EntrenamientoCard, EjercicioCard, ResumenPanel,
│                 # LoadingSpinner, ErrorMessage, StartupError,
│                 # AppErrorBoundary
└── pages/        # HomePage, EntrenamientoPage, NotFoundPage

cypress/
└── e2e/          # Pruebas E2E: home.cy.js, entrenamiento.cy.js, errores.cy.js
```
