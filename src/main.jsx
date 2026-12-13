import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppErrorBoundary from './components/AppErrorBoundary.jsx'
import StartupError from './components/StartupError.jsx'
import { reloadPage } from './services/navigation.js'

// Mock de MSW activo también en producción: la demo en GitHub Pages
// no cuenta con un backend real, así que el Service Worker responde
// las solicitudes de /api directamente en el navegador.
async function enableMocking() {
  const { worker } = await import('./mocks/browser')
  return worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },
  })
}

const rootElement = document.getElementById('root')

enableMocking()
  .then(() => {
    createRoot(rootElement).render(
      <StrictMode>
        <AppErrorBoundary>
          <App />
        </AppErrorBoundary>
      </StrictMode>,
    )
  })
  // Si el Service Worker no se registra, se muestra un aviso en lugar
  // de dejar la pantalla en blanco.
  .catch((error) => {
    console.error('No se pudo iniciar el mock de MSW:', error)
    createRoot(rootElement).render(
      <StartupError
        message="El servicio de datos local no está disponible. Recarga la página para intentarlo nuevamente."
        onRetry={reloadPage}
      />,
    )
  })
