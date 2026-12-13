import { fetchJson, ApiError } from './httpClient';

// Las peticiones viven bajo BASE_URL para que el Service Worker,
// registrado con scope en la subcarpeta (GitHub Pages), las intercepte.
const API_BASE = `${import.meta.env.BASE_URL}api`;

// Se reexporta para no romper a quienes importan ApiError desde aquí.
export { ApiError };

// API REST mock: lista los entrenamientos disponibles con categoría,
// duración y objetivos.
export function fetchEntrenamientos(options) {
  return fetchJson(`${API_BASE}/entrenamientos`, options);
}
