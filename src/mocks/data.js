export const entrenamientos = [
  {
    id: 1,
    titulo: 'Cardio Quemagrasa',
    categoria: 'Cardio',
    duracionMin: 30,
    descripcion: 'Rutina de alta energía para elevar el ritmo cardíaco y quemar calorías.',
    objetivos: ['Quemar calorías', 'Resistencia', 'Energía'],
  },
  {
    id: 2,
    titulo: 'Fuerza Total',
    categoria: 'Fuerza',
    duracionMin: 45,
    descripcion: 'Entrenamiento con peso para ganar masa muscular y fuerza funcional.',
    objetivos: ['Ganar músculo', 'Tonificar', 'Fuerza funcional'],
  },
  {
    id: 3,
    titulo: 'HIIT Express',
    categoria: 'HIIT',
    duracionMin: 20,
    descripcion: 'Intervalos de alta intensidad para obtener resultados en poco tiempo.',
    objetivos: ['Alta intensidad', 'Poco tiempo', 'Quema de grasa'],
  },
  {
    id: 4,
    titulo: 'Yoga Matinal',
    categoria: 'Flexibilidad',
    duracionMin: 40,
    descripcion: 'Secuencia suave para comenzar el día con flexibilidad y calma.',
    objetivos: ['Flexibilidad', 'Equilibrio', 'Respiración'],
  },
  {
    id: 5,
    titulo: 'Core de Acero',
    categoria: 'Core',
    duracionMin: 25,
    descripcion: 'Trabajo enfocado en abdomen y zona media para una postura sólida.',
    objetivos: ['Abdomen', 'Estabilidad', 'Postura'],
  },
  {
    id: 6,
    titulo: 'Descanso Activo',
    categoria: 'Recuperación',
    duracionMin: 15,
    descripcion: 'Jornada ligera de movilidad para recuperar el cuerpo entre sesiones.',
    objetivos: ['Recuperación', 'Movilidad suave', 'Bienestar'],
  },
];

// Detalle por entrenamiento consultado vía GraphQL: ejercicios con sus
// series, repeticiones y calorías quemadas estimadas por ejercicio.
export const detallesPorEntrenamiento = {
  'Cardio Quemagrasa': {
    ejercicios: [
      { id: 'e-car-1', nombre: 'Jumping jacks', series: 3, repeticiones: 20, caloriasQuemadas: 80 },
      { id: 'e-car-2', nombre: 'Burpees', series: 4, repeticiones: 12, caloriasQuemadas: 120 },
      { id: 'e-car-3', nombre: 'Trote en el lugar', series: 3, repeticiones: 40, caloriasQuemadas: 95 },
    ],
  },
  'Fuerza Total': {
    ejercicios: [
      { id: 'e-fue-1', nombre: 'Sentadillas con peso', series: 4, repeticiones: 10, caloriasQuemadas: 110 },
      { id: 'e-fue-2', nombre: 'Press de banca', series: 4, repeticiones: 8, caloriasQuemadas: 95 },
      { id: 'e-fue-3', nombre: 'Peso muerto', series: 3, repeticiones: 8, caloriasQuemadas: 130 },
    ],
  },
  'HIIT Express': {
    ejercicios: [
      { id: 'e-hii-1', nombre: 'Sprints', series: 5, repeticiones: 30, caloriasQuemadas: 100 },
      { id: 'e-hii-2', nombre: 'Mountain climbers', series: 4, repeticiones: 25, caloriasQuemadas: 85 },
    ],
  },
  'Yoga Matinal': {
    ejercicios: [
      { id: 'e-yog-1', nombre: 'Saludo al sol', series: 3, repeticiones: 5, caloriasQuemadas: 40 },
      { id: 'e-yog-2', nombre: 'Postura del guerrero', series: 3, repeticiones: 8, caloriasQuemadas: 35 },
    ],
  },
  'Core de Acero': {
    ejercicios: [
      { id: 'e-cor-1', nombre: 'Plancha', series: 4, repeticiones: 45, caloriasQuemadas: 60 },
      { id: 'e-cor-2', nombre: 'Crunches', series: 4, repeticiones: 20, caloriasQuemadas: 55 },
    ],
  },
  // Lista vacía a propósito: permite probar cómo reacciona la interfaz
  // cuando un entrenamiento no tiene ejercicios registrados.
  'Descanso Activo': {
    ejercicios: [],
  },
};
