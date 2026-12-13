// Error que conserva el estado de la respuesta (404, 5xx, 'network',
// 'graphql'), para que la interfaz pueda ofrecer acciones de recuperación
// pertinentes (p. ej. ocultar el reintento ante un 404).
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Cliente HTTP compartido por los servicios REST y GraphQL: unifica el
// tratamiento de errores de red, estados HTTP y cuerpos JSON inválidos,
// manteniendo coherentes los mensajes y la taxonomía de ApiError.
// Las señales abortadas se propagan como AbortError sin envolver.
export async function fetchJson(url, { signal, ...init } = {}) {
  let response;
  try {
    response = await fetch(url, { ...init, signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(
      'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo nuevamente.',
      'network'
    );
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new ApiError('El recurso solicitado no existe en el catálogo.', 404);
    }
    if (response.status >= 500) {
      throw new ApiError(
        'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.',
        response.status
      );
    }
    throw new ApiError(`La solicitud falló con estado ${response.status}.`, response.status);
  }

  try {
    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(
      'El servidor respondió con datos inválidos. Inténtalo nuevamente.',
      response.status
    );
  }
}
