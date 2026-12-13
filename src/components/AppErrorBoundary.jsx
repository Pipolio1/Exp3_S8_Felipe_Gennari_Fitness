import { Component } from 'react';
import StartupError from './StartupError';
import { reloadPage } from '../services/navigation';

// ErrorBoundary de la aplicación: un error de render no controlado
// deja la pantalla en blanco; aquí se degrada a una pantalla de error
// con recarga, en lugar de desmontar toda la app.
class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Error no controlado en la aplicación:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <StartupError
          title="La aplicación encontró un problema"
          message="Ocurrió un error inesperado al mostrar esta vista. Recarga la página para intentarlo nuevamente."
          onRetry={reloadPage}
        />
      );
    }
    return this.props.children;
  }
}

export default AppErrorBoundary;
