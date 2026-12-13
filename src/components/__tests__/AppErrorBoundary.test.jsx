import { render, screen, fireEvent } from '@testing-library/react';
import AppErrorBoundary from '../AppErrorBoundary';
import { reloadPage } from '../../services/navigation';

// jsdom no permite redefinir window.location.reload: la recarga se
// sustituye por un espía a nivel de módulo.
jest.mock('../../services/navigation', () => ({
  reloadPage: jest.fn(),
}));

// Componente que falla al renderizar para activar el boundary.
function Bomba() {
  throw new Error('explosión de prueba');
}

describe('AppErrorBoundary', () => {
  beforeEach(() => {
    reloadPage.mockClear();
  });

  test('renderiza sus hijos cuando no hay error', () => {
    render(
      <AppErrorBoundary>
        <p>Contenido sano</p>
      </AppErrorBoundary>
    );

    expect(screen.getByText('Contenido sano')).toBeInTheDocument();
  });

  test('degrada a StartupError cuando un hijo falla al renderizar', () => {
    // React registra el error capturado en consola; se silencia para
    // mantener limpia la salida del test.
    jest.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AppErrorBoundary>
        <Bomba />
      </AppErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'La aplicación encontró un problema' })
    ).toBeInTheDocument();

    console.error.mockRestore();
  });

  test('el botón Recargar página recarga la ventana', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AppErrorBoundary>
        <Bomba />
      </AppErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Recargar página' }));
    expect(reloadPage).toHaveBeenCalledTimes(1);

    console.error.mockRestore();
  });
});
