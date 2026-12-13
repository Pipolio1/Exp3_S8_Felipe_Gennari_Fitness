import { render, screen, fireEvent } from '@testing-library/react';
import StartupError from '../StartupError';

describe('StartupError', () => {
  test('muestra el título por defecto, el mensaje y el aviso accesible', () => {
    render(<StartupError message="El servicio de datos local no está disponible." onRetry={() => {}} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'No se pudo iniciar la aplicación' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('El servicio de datos local no está disponible.')
    ).toBeInTheDocument();
  });

  test('acepta un título personalizado', () => {
    render(
      <StartupError
        title="La aplicación encontró un problema"
        message="Ocurrió un error inesperado."
        onRetry={() => {}}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'La aplicación encontró un problema' })
    ).toBeInTheDocument();
  });

  test('el botón Recargar página invoca onRetry', () => {
    const onRetry = jest.fn();
    render(<StartupError message="Falla" onRetry={onRetry} />);

    fireEvent.click(screen.getByRole('button', { name: 'Recargar página' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
