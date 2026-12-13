import { NavLink } from 'react-router';
import { fetchEntrenamientos } from '../services/api';
import useFetch from '../hooks/useFetch';

// Los entrenamientos vienen de la misma consulta REST que usa la portada
// (compartida vía caché), así ambas vistas muestran el mismo catálogo.
// Mientras carga o si falla, se muestra solo la marca: la portada
// comunica el estado de la consulta con su propio indicador y reintento.
function Navbar() {
  const { data: entrenamientos } = useFetch(fetchEntrenamientos, '/api/entrenamientos');

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        🏋️ Fitness Tracker
      </NavLink>
      {entrenamientos && (
        <ul className="navbar-links">
          {entrenamientos.map((entrenamiento) => (
            <li key={entrenamiento.id}>
              <NavLink
                to={`/entrenamiento/${encodeURIComponent(entrenamiento.titulo)}`}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                {entrenamiento.titulo}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}

export default Navbar;
