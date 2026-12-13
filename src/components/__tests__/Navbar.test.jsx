import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Navbar from '../Navbar';

// Los entrenamientos llegan vía MSW (handler REST real, con su delay simulado).
describe('Navbar', () => {
  test('muestra la marca y un enlace por cada entrenamiento del catálogo', async () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Fitness Tracker/ })).toBeInTheDocument();

    expect(await screen.findByRole('link', { name: 'Cardio Quemagrasa' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Descanso Activo' })).toHaveAttribute(
      'href',
      '/entrenamiento/Descanso%20Activo'
    );
    expect(screen.getAllByRole('link')).toHaveLength(7); // marca + 6 entrenamientos
  });

  test('marca como activo el enlace del entrenamiento de la ruta actual', async () => {
    render(
      <MemoryRouter initialEntries={['/entrenamiento/Cardio%20Quemagrasa']}>
        <Navbar />
      </MemoryRouter>
    );

    expect(await screen.findByRole('link', { name: 'Cardio Quemagrasa' })).toHaveClass('active');
  });
});
