import { useState, useCallback } from 'react';
import { useParams } from 'react-router';
import { fetchEntrenamientoDetalle } from '../services/graphql';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EjercicioCard from '../components/EjercicioCard';
import ResumenPanel from '../components/ResumenPanel';

function EntrenamientoPage() {
  const { titulo } = useParams();
  // Pestañas con estado local: alternar entre ejercicios y resumen no
  // repite la consulta, los datos ya vienen en la misma respuesta GraphQL.
  const [tab, setTab] = useState('ejercicios');
  // Fetcher con identidad estable: la consulta se repite solo cuando
  // cambia el entrenamiento, no en cada render.
  const fetcher = useCallback((options) => fetchEntrenamientoDetalle(titulo, options), [titulo]);
  const { data: entrenamiento, loading, error, retry } = useFetch(
    fetcher,
    `/graphql:entrenamiento:${titulo}`
  );

  if (loading) {
    return <LoadingSpinner message={`Buscando los ejercicios de ${titulo}...`} />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={retry} />;
  }

  const viendoEjercicios = tab === 'ejercicios';

  return (
    <section>
      <h1>{entrenamiento.titulo}</h1>
      <p className="subtitle">
        {entrenamiento.categoria} · {entrenamiento.duracionMin} min — revisa los ejercicios o el resumen de tu sesión.
      </p>

      <div className="tab-bar" role="tablist" aria-label="Detalle del entrenamiento">
        <button
          type="button"
          role="tab"
          aria-selected={viendoEjercicios}
          className={viendoEjercicios ? 'tab active' : 'tab'}
          onClick={() => setTab('ejercicios')}
        >
          💪 Ejercicios ({entrenamiento.ejercicios.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!viendoEjercicios}
          className={viendoEjercicios ? 'tab' : 'tab active'}
          onClick={() => setTab('resumen')}
        >
          📊 Resumen
        </button>
      </div>

      {viendoEjercicios ? (
        entrenamiento.ejercicios.length === 0 ? (
          <p className="empty-message">
            No hay ejercicios registrados para este entrenamiento por ahora.
            Vuelve pronto.
          </p>
        ) : (
          <ul className="card-list">
            {entrenamiento.ejercicios.map((ejercicio) => (
              <li key={ejercicio.id}>
                <EjercicioCard ejercicio={ejercicio} />
              </li>
            ))}
          </ul>
        )
      ) : (
        <ResumenPanel entrenamiento={entrenamiento} />
      )}
    </section>
  );
}

export default EntrenamientoPage;
