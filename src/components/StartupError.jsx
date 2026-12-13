// Pantalla de error de arranque: la usan main.jsx (cuando el Service
// Worker de MSW no logra registrarse) y AppErrorBoundary (ante errores
// de render no controlados). Componente React puro, sin innerHTML ni
// handlers en línea, compatible con CSP y reutilizable en pruebas.
function StartupError({
  title = 'No se pudo iniciar la aplicación',
  message,
  onRetry,
}) {
  return (
    <main className="container">
      <div className="error-box" role="alert">
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="error-actions">
          <button type="button" className="btn" onClick={onRetry}>
            Recargar página
          </button>
        </div>
      </div>
    </main>
  );
}

export default StartupError;
