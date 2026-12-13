// Panel de resumen del entrenamiento: los totales se calculan en el
// cliente a partir de los ejercicios que ya vinieron en la consulta
// GraphQL, así que alternar a esta pestaña no dispara otra petición.
function ResumenPanel({ entrenamiento }) {
  const totalEjercicios = entrenamiento.ejercicios.length;
  const caloriasTotales = entrenamiento.ejercicios.reduce(
    (total, ejercicio) => total + ejercicio.caloriasQuemadas,
    0
  );

  return (
    <article className="info-card">
      <h2>Resumen del entrenamiento</h2>
      <p className="info-detail">Categoría: {entrenamiento.categoria}</p>
      <p className="info-detail">Duración: {entrenamiento.duracionMin} min</p>
      <p className="info-detail">Ejercicios: {totalEjercicios}</p>
      <p className="info-price">
        {caloriasTotales} kcal <span className="info-price-note">estimadas en total</span>
      </p>
    </article>
  );
}

export default ResumenPanel;
