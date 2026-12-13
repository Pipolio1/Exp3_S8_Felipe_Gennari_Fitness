import { http, HttpResponse } from 'msw';
import { server } from '../../../jest.setup';
import { fetchEntrenamientos, ApiError } from '../api';

describe('fetchEntrenamientos (API REST)', () => {
  test('devuelve la lista de entrenamientos cuando el servidor responde bien', async () => {
    const entrenamientos = await fetchEntrenamientos();

    expect(entrenamientos).toHaveLength(6);
    expect(entrenamientos[0]).toMatchObject({ titulo: 'Cardio Quemagrasa', categoria: 'Cardio' });
  });

  test('traduce un 404 a ApiError con mensaje de catálogo', async () => {
    server.use(
      http.get('*/api/entrenamientos', () => new HttpResponse(null, { status: 404 }))
    );

    await expect(fetchEntrenamientos()).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'El recurso solicitado no existe en el catálogo.',
    });
  });

  test('traduce un 500 a ApiError con mensaje de problema del servidor', async () => {
    server.use(
      http.get('*/api/entrenamientos', () => new HttpResponse(null, { status: 500 }))
    );

    await expect(fetchEntrenamientos()).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message:
        'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.',
    });
  });

  test('otros estados HTTP conservan el código en el mensaje', async () => {
    server.use(
      http.get('*/api/entrenamientos', () => new HttpResponse(null, { status: 400 }))
    );

    await expect(fetchEntrenamientos()).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'La solicitud falló con estado 400.',
    });
  });

  test('un cuerpo JSON inválido se reporta como datos inválidos', async () => {
    server.use(
      http.get('*/api/entrenamientos', () => HttpResponse.text('esto-no-es-json'))
    );

    await expect(fetchEntrenamientos()).rejects.toMatchObject({
      name: 'ApiError',
      status: 200,
      message: 'El servidor respondió con datos inválidos. Inténtalo nuevamente.',
    });
  });

  test('un fallo de red se reporta con estado "network"', async () => {
    server.use(http.get('*/api/entrenamientos', () => HttpResponse.error()));

    const promesa = fetchEntrenamientos();
    await expect(promesa).rejects.toBeInstanceOf(ApiError);
    await expect(promesa).rejects.toMatchObject({
      status: 'network',
      message:
        'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo nuevamente.',
    });
  });

  test('una señal ya abortada propaga AbortError sin envolverla en ApiError', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchEntrenamientos({ signal: controller.signal })
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  test('una cancelación durante la lectura del cuerpo propaga AbortError', async () => {
    const abortError = new DOMException('Cancelada', 'AbortError');
    // La respuesta es válida, pero su lectura se cancela a mitad de camino.
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.reject(abortError),
    });

    await expect(fetchEntrenamientos()).rejects.toBe(abortError);

    fetchSpy.mockRestore();
  });
});
