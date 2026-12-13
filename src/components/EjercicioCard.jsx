function EjercicioCard({ ejercicio }) {
  return (
    <article className="info-card">
      <h2>{ejercicio.nombre}</h2>
      <p className="info-detail">Series: {ejercicio.series}</p>
      <p className="info-detail">Repeticiones: {ejercicio.repeticiones}</p>
      <p className="info-price">
        {ejercicio.caloriasQuemadas} kcal <span className="info-price-note">quemadas</span>
      </p>
    </article>
  );
}

export default EjercicioCard;
