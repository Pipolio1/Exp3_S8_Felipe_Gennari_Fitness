import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import EntrenamientoCard from '../EntrenamientoCard';
import EjercicioCard from '../EjercicioCard';
import ResumenPanel from '../ResumenPanel';

describe('EntrenamientoCard', () => {
  const entrenamiento = {
    id: 1,
    titulo: 'Cardio Quemagrasa',
    categoria: 'Cardio',
    duracionMin: 30,
    objetivos: ['Quemar calorías', 'Resistencia', 'Energía'],
  };

  test('enlaza al detalle del entrenamiento y lista sus objetivos', () => {
    render(
      <MemoryRouter>
        <EntrenamientoCard entrenamiento={entrenamiento} />
      </MemoryRouter>
    );

    const enlace = screen.getByRole('link');
    expect(enlace).toHaveAttribute('href', '/entrenamiento/Cardio%20Quemagrasa');
    expect(screen.getByRole('heading', { name: 'Cardio Quemagrasa' })).toBeInTheDocument();
    expect(screen.getByText(/Cardio · 30 min/)).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('EjercicioCard', () => {
  test('muestra nombre, series, repeticiones y calorías quemadas', () => {
    const ejercicio = {
      id: 'e1',
      nombre: 'Burpees',
      series: 4,
      repeticiones: 12,
      caloriasQuemadas: 120,
    };

    render(<EjercicioCard ejercicio={ejercicio} />);

    expect(screen.getByRole('heading', { name: 'Burpees' })).toBeInTheDocument();
    expect(screen.getByText(/Series: 4/)).toBeInTheDocument();
    expect(screen.getByText(/Repeticiones: 12/)).toBeInTheDocument();
    expect(screen.getByText(/120 kcal/)).toBeInTheDocument();
  });
});

describe('ResumenPanel', () => {
  test('calcula los totales del entrenamiento a partir de sus ejercicios', () => {
    const entrenamiento = {
      titulo: 'Cardio Quemagrasa',
      categoria: 'Cardio',
      duracionMin: 30,
      ejercicios: [
        { id: 'e1', nombre: 'Jumping jacks', series: 3, repeticiones: 20, caloriasQuemadas: 80 },
        { id: 'e2', nombre: 'Burpees', series: 4, repeticiones: 12, caloriasQuemadas: 120 },
      ],
    };

    render(<ResumenPanel entrenamiento={entrenamiento} />);

    expect(screen.getByRole('heading', { name: 'Resumen del entrenamiento' })).toBeInTheDocument();
    expect(screen.getByText(/Categoría: Cardio/)).toBeInTheDocument();
    expect(screen.getByText(/Duración: 30 min/)).toBeInTheDocument();
    expect(screen.getByText(/Ejercicios: 2/)).toBeInTheDocument();
    // 80 + 120 = 200 kcal estimadas en total.
    expect(screen.getByText(/200 kcal/)).toBeInTheDocument();
  });
});
