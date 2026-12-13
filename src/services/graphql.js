import { fetchJson, ApiError } from './httpClient';

// Endpoint único de GraphQL, bajo BASE_URL para que el Service Worker
// lo intercepte también en la subcarpeta de GitHub Pages.
const GRAPHQL_ENDPOINT = `${import.meta.env.BASE_URL}graphql`;

// A diferencia de REST, el cliente define los campos exactos que necesita:
// una sola consulta trae los ejercicios del entrenamiento, sin over-fetching.
const ENTRENAMIENTO_DETALLE_QUERY = `
  query GetEntrenamientoDetalle($titulo: String!) {
    entrenamiento(titulo: $titulo) {
      titulo
      categoria
      duracionMin
      ejercicios {
        id
        nombre
        series
        repeticiones
        caloriasQuemadas
      }
    }
  }
`;

// API GraphQL mock: consulta el detalle de un entrenamiento (ejercicios,
// series, repeticiones y calorías). GraphQL responde con { data, errors }:
// los errores no dependen del código de estado HTTP, así que se revisan
// por separado. El código en `extensions.code` distingue los errores de
// negocio (NOT_FOUND → 404, sin reintento) de los fallos internos del
// resolver (recuperables).
export async function fetchEntrenamientoDetalle(titulo, { signal } = {}) {
  const payload = await fetchJson(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: ENTRENAMIENTO_DETALLE_QUERY,
      variables: { titulo },
    }),
    signal,
  });

  if (payload.errors?.length) {
    const [primerError] = payload.errors;
    const esNegocio = primerError.extensions?.code === 'NOT_FOUND';
    throw new ApiError(
      primerError.message,
      esNegocio ? 404 : 'graphql'
    );
  }

  return payload.data.entrenamiento;
}
