import { http, HttpResponse, delay } from 'msw';
import { graphql } from 'msw/graphql';
import { entrenamientos, detallesPorEntrenamiento } from './data.js';

// API GraphQL: un único endpoint; el comodín intercepta la ruta con o
// sin el prefijo de la subcarpeta (BASE_URL) en desarrollo y gh-pages.
const api = graphql.link('*/graphql');

// El fallo 500 aleatorio se desactiva en modo e2e para que las pruebas
// de Cypress sean deterministas (en Jest sigue activo: import.meta.env
// no tiene MODE, así que esta constante queda en true).
const RANDOM_FAILURE_ENABLED = import.meta.env.MODE !== 'e2e';

export const handlers = [
  // API REST: lista los entrenamientos disponibles.
  // Comodín al inicio: intercepta la ruta con o sin el prefijo de la
  // subcarpeta (BASE_URL), tanto en desarrollo como en GitHub Pages.
  http.get('*/api/entrenamientos', async () => {
    await delay(800);
    return HttpResponse.json(entrenamientos);
  }),

  // API GraphQL: una sola consulta trae los ejercicios del entrenamiento,
  // demostrando la ventaja de GraphQL frente a múltiples endpoints REST.
  api.query('GetEntrenamientoDetalle', async ({ variables }) => {
    await delay(1000);

    // Simula un fallo de servidor ocasional (~10%) para probar
    // el manejo de errores 500 en el frontend.
    if (RANDOM_FAILURE_ENABLED && Math.random() < 0.1) {
      return HttpResponse.json(
        { errors: [{ message: 'Error interno del servidor', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] },
        { status: 500, statusText: 'Internal Server Error' }
      );
    }

    const entrenamiento = entrenamientos.find((e) => e.titulo === variables.titulo);
    const detalle = detallesPorEntrenamiento[variables.titulo];

    // Los errores de GraphQL viajan en el campo `errors` de la respuesta,
    // junto a los datos parciales (aquí, entrenamiento: null). El código
    // NOT_FOUND lo marca como error de negocio: el cliente lo traduce a
    // 404 y la interfaz no ofrece reintentar.
    if (!entrenamiento || !detalle) {
      return HttpResponse.json({
        data: { entrenamiento: null },
        errors: [
          {
            message: `No existe el entrenamiento "${variables.titulo}"`,
            extensions: { code: 'NOT_FOUND' },
          },
        ],
      });
    }

    return HttpResponse.json({
      data: {
        entrenamiento: {
          titulo: entrenamiento.titulo,
          categoria: entrenamiento.categoria,
          duracionMin: entrenamiento.duracionMin,
          ejercicios: detalle.ejercicios,
        },
      },
    });
  }),
];
