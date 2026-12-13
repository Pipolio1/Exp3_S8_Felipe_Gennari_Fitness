import { fetchEntrenamientos } from '../../services/api';
import { fetchEntrenamientoDetalle } from '../../services/graphql';
import { entrenamientos, detallesPorEntrenamiento } from '../data';

// Pruebas de los handlers reales (sin overrides de server.use): verifican
// que el mock responde como lo haría el backend, incluyendo el fallo 500
// aleatorio. Math.random se controla en cada escenario para que las
// pruebas sean deterministas.
describe('handlers de MSW', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('GET /api/entrenamientos devuelve el catálogo completo', async () => {
    const lista = await fetchEntrenamientos();

    expect(lista).toEqual(entrenamientos);
    expect(lista).toHaveLength(6);
  });

  test('GetEntrenamientoDetalle devuelve los ejercicios del mock', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    const detalle = await fetchEntrenamientoDetalle('Cardio Quemagrasa');

    expect(detalle.titulo).toBe('Cardio Quemagrasa');
    expect(detalle.categoria).toBe('Cardio');
    expect(detalle.ejercicios).toEqual(detallesPorEntrenamiento['Cardio Quemagrasa'].ejercicios);
  });

  test('GetEntrenamientoDetalle con entrenamiento inexistente responde con errors', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);

    await expect(fetchEntrenamientoDetalle('Entrenamiento Fantasma')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'No existe el entrenamiento "Entrenamiento Fantasma"',
    });
  });

  test('GetEntrenamientoDetalle simula el fallo 500 aleatorio del servidor', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);

    await expect(fetchEntrenamientoDetalle('Cardio Quemagrasa')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
      message:
        'El servidor tuvo un problema al responder. Inténtalo de nuevo en unos segundos.',
    });
  });
});
