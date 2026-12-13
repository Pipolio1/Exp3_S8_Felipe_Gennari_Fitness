import { fetchEntrenamientos } from '../services/api';
import useFetch from '../hooks/useFetch';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EntrenamientoCard from '../components/EntrenamientoCard';

function HomePage() {
  const { data: entrenamientos, loading, error, retry } = useFetch(fetchEntrenamientos, '/api/entrenamientos');

  if (loading) {
    return <LoadingSpinner message="Cargando entrenamientos..." />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={retry} />;
  }

  return (
    <section>
      <h1>Elige tu entrenamiento</h1>
      <p className="subtitle">Selecciona un plan para ver sus ejercicios, repeticiones y calorías.</p>
      <div className="workout-grid">
        {entrenamientos.map((entrenamiento) => (
          <EntrenamientoCard key={entrenamiento.id} entrenamiento={entrenamiento} />
        ))}
      </div>
    </section>
  );
}

export default HomePage;
