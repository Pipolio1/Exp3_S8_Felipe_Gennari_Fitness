import { Link } from 'react-router';

function EntrenamientoCard({ entrenamiento }) {
  return (
    <Link
      to={`/entrenamiento/${encodeURIComponent(entrenamiento.titulo)}`}
      className="workout-card"
    >
      <span className="workout-icon">🏋️</span>
      <h2>{entrenamiento.titulo}</h2>
      <p className="workout-category">
        {entrenamiento.categoria} · {entrenamiento.duracionMin} min
      </p>
      <ul className="tag-list">
        {entrenamiento.objetivos.map((objetivo) => (
          <li key={objetivo} className="tag">{objetivo}</li>
        ))}
      </ul>
    </Link>
  );
}

export default EntrenamientoCard;
