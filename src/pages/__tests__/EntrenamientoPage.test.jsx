import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { HttpResponse } from 'msw';
import { graphql } from 'msw/graphql';
import { server } from '../../../jest.setup';
import { entrenamientos, detallesPorEntrenamiento } from '../../mocks/data';
import EntrenamientoPage from '../EntrenamientoPage';

// El handler real falla aleatoriamente (~10%): este override responde
// los mismos datos de forma determinística para las pruebas.
const api = graphql.link('*/graphql');

function useDeterministicDetalle() {
  server.use(
    api.query('GetEntrenamientoDetalle', ({ variables }) => {
      const entrenamiento = entrenamientos.find((e) => e.titulo === variables.titulo);
      const detalle = detallesPorEntrenamiento[variables.titulo];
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
    })
  );
}

function renderEntrenamiento(titulo) {
  return render(
    <MemoryRouter initialEntries={[`/entrenamiento/${encodeURIComponent(titulo)}`]}>
      <Routes>
        <Route path="/entrenamiento/:titulo" element={<EntrenamientoPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('EntrenamientoPage', () => {
  beforeEach(() => {
    useDeterministicDetalle();
  });

  test('carga el detalle y alterna entre las pestañas Ejercicios y Resumen', async () => {
    renderEntrenamiento('Cardio Quemagrasa');

    expect(screen.getByRole('status')).toBeInTheDocument();

    // Pestaña inicial: ejercicios de Cardio Quemagrasa.
    expect(await screen.findByRole('heading', { name: 'Cardio Quemagrasa' })).toBeInTheDocument();
    expect(screen.getByText('Jumping jacks')).toBeInTheDocument();
    expect(screen.getByText('Burpees')).toBeInTheDocument();

    const tabEjercicios = screen.getByRole('tab', { name: /Ejercicios \(3\)/ });
    const tabResumen = screen.getByRole('tab', { name: /Resumen/ });
    expect(tabEjercicios).toHaveAttribute('aria-selected', 'true');
    expect(tabResumen).toHaveAttribute('aria-selected', 'false');

    // Al cambiar a Resumen se muestran los totales y se ocultan los ejercicios.
    fireEvent.click(tabResumen);
    expect(tabResumen).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: 'Resumen del entrenamiento' })).toBeInTheDocument();
    // 80 + 120 + 95 = 295 kcal estimadas en total.
    expect(screen.getByText(/295 kcal/)).toBeInTheDocument();
    expect(screen.queryByText('Jumping jacks')).not.toBeInTheDocument();

    // Volver a Ejercicios no repite la consulta y los muestra de nuevo.
    fireEvent.click(screen.getByRole('tab', { name: /Ejercicios \(3\)/ }));
    expect(screen.getByText('Jumping jacks')).toBeInTheDocument();
  });

  test('muestra el estado vacío para un entrenamiento sin ejercicios', async () => {
    renderEntrenamiento('Descanso Activo');

    expect(await screen.findByRole('heading', { name: 'Descanso Activo' })).toBeInTheDocument();
    expect(
      screen.getByText(/No hay ejercicios registrados para este entrenamiento por ahora/)
    ).toBeInTheDocument();

    // El resumen refleja el entrenamiento vacío: 0 ejercicios, 0 kcal.
    fireEvent.click(screen.getByRole('tab', { name: /Resumen/ }));
    expect(screen.getByText(/Ejercicios: 0/)).toBeInTheDocument();
    expect(screen.getByText(/0 kcal/)).toBeInTheDocument();
  });

  test('ante un entrenamiento inexistente muestra error 404 sin botón de reintento', async () => {
    renderEntrenamiento('Entrenamiento Fantasma');

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No existe el entrenamiento "Entrenamiento Fantasma"');
    expect(
      screen.queryByRole('button', { name: 'Reintentar' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument();
  });
});
