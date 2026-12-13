import { HttpResponse } from 'msw';
import { graphql } from 'msw/graphql';
import { server } from '../../../jest.setup';
import { fetchEntrenamientoDetalle } from '../graphql';

// El handler real tiene un fallo 500 aleatorio (~10%): para que las
// pruebas sean determinísticas se sobrescribe en cada escenario.
const api = graphql.link('*/graphql');

describe('fetchEntrenamientoDetalle (API GraphQL)', () => {
  test('devuelve los ejercicios del entrenamiento en una sola consulta', async () => {
    server.use(
      api.query('GetEntrenamientoDetalle', ({ variables }) =>
        HttpResponse.json({
          data: {
            entrenamiento: {
              titulo: variables.titulo,
              categoria: 'Cardio',
              duracionMin: 30,
              ejercicios: [{ id: 'e1', nombre: 'Burpees' }],
            },
          },
        })
      )
    );

    const detalle = await fetchEntrenamientoDetalle('Cardio Quemagrasa');

    expect(detalle.titulo).toBe('Cardio Quemagrasa');
    expect(detalle.ejercicios).toHaveLength(1);
  });

  test('un entrenamiento inexistente se traduce a ApiError 404 desde extensions.code', async () => {
    server.use(
      api.query('GetEntrenamientoDetalle', () =>
        HttpResponse.json({
          data: { entrenamiento: null },
          errors: [
            {
              message: 'No existe el entrenamiento "Entrenamiento Fantasma"',
              extensions: { code: 'NOT_FOUND' },
            },
          ],
        })
      )
    );

    await expect(fetchEntrenamientoDetalle('Entrenamiento Fantasma')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'No existe el entrenamiento "Entrenamiento Fantasma"',
    });
  });

  test('un fallo interno del resolver es recuperable y permite reintentar', async () => {
    server.use(
      api.query('GetEntrenamientoDetalle', () =>
        HttpResponse.json({
          data: { entrenamiento: { titulo: 'Cardio Quemagrasa' } },
          errors: [
            {
              message: 'Fallo parcial del resolver',
              extensions: { code: 'INTERNAL_SERVER_ERROR' },
            },
          ],
        })
      )
    );

    // Sin código NOT_FOUND no se asume 404: el estado 'graphql' deja
    // visible el botón de reintento en la interfaz.
    await expect(fetchEntrenamientoDetalle('Cardio Quemagrasa')).rejects.toMatchObject({
      name: 'ApiError',
      status: 'graphql',
      message: 'Fallo parcial del resolver',
    });
  });

  test('un error HTTP 500 se reporta como problema del servidor', async () => {
    server.use(
      api.query('GetEntrenamientoDetalle', () =>
        HttpResponse.json(
          { errors: [{ message: 'Error interno del servidor' }] },
          { status: 500 }
        )
      )
    );

    await expect(fetchEntrenamientoDetalle('Cardio Quemagrasa')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message:
        'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.',
    });
  });

  test('un fallo de red se reporta con estado "network"', async () => {
    server.use(api.query('GetEntrenamientoDetalle', () => HttpResponse.error()));

    await expect(fetchEntrenamientoDetalle('Cardio Quemagrasa')).rejects.toMatchObject({
      name: 'ApiError',
      status: 'network',
    });
  });

  test('un cuerpo JSON inválido se reporta como datos inválidos', async () => {
    server.use(
      api.query('GetEntrenamientoDetalle', () => HttpResponse.text('esto-no-es-json'))
    );

    await expect(fetchEntrenamientoDetalle('Cardio Quemagrasa')).rejects.toMatchObject({
      name: 'ApiError',
      status: 200,
      message: 'El servidor respondió con datos inválidos. Inténtalo nuevamente.',
    });
  });

  test('una señal ya abortada propaga AbortError sin envolverla en ApiError', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      fetchEntrenamientoDetalle('Cardio Quemagrasa', { signal: controller.signal })
    ).rejects.toMatchObject({ name: 'AbortError' });
  });

  test('una cancelación durante la lectura del cuerpo propaga AbortError', async () => {
    const abortError = new DOMException('Cancelada', 'AbortError');
    // La respuesta HTTP es válida, pero su lectura se cancela a mitad de camino.
    const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.reject(abortError),
    });

    await expect(fetchEntrenamientoDetalle('Cardio Quemagrasa')).rejects.toBe(abortError);

    fetchSpy.mockRestore();
  });
});
