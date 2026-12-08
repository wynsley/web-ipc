// Bloques con imágenes: hero de Inicio y galerías de Vida estudiantil.
// Cada imagen puede venir de la Biblioteca (imageUrl) o ser una foto base del
// sitio (preset). El sitio público resuelve cada preset con su archivo propio.

export const HERO_PRESET_KEYS = ["hero-campus", "hero-digital", "hero-team", "hero-languages"];

export const ACTIVITY_PRESET_KEYS = [
  "activity-academic",
  "activity-cultural",
  "activity-sport",
  "activity-integration",
  "activity-contest",
  "activity-institutional",
];

export const SPACE_PRESET_KEYS = [
  "space-facade",
  "space-classrooms",
  "space-computer-lab",
  "space-courtyard",
  "space-library",
  "space-study-area",
  "space-common-area",
];

export const MEDIA_PRESET_KEYS = [
  ...HERO_PRESET_KEYS,
  ...ACTIVITY_PRESET_KEYS,
  ...SPACE_PRESET_KEYS,
];

const photo = (preset, alt) => ({ imageUrl: "", preset, alt });

export const MEDIA_CONTENT_CATALOG = [
  {
    key: "home.hero",
    section: "home",
    sectionLabel: "Inicio",
    title: "Portada principal (hero)",
    description:
      "Frase destacada, título y fotos del carrusel con el que abre la página de Inicio.",
    pages: ["Inicio"],
    defaultData: {
      eyebrow: "¡Tu futuro comienza aquí!",
      title: "DESCUBRE NUESTRAS CARRERAS",
      slides: [
        photo("hero-campus", "Infraestructura del instituto"),
        photo("hero-digital", "Escena ilustrativa de aprendizaje digital"),
        photo("hero-team", "Escena ilustrativa de un proyecto de gestión en equipo"),
        photo("hero-languages", "Escena ilustrativa de práctica de interpretación"),
      ],
    },
  },
  {
    key: "studentLife.activities",
    section: "studentLife",
    sectionLabel: "Vida estudiantil",
    title: "Galería de actividades",
    description:
      "Título y tarjetas con foto del carrusel de actividades académicas, culturales y deportivas.",
    pages: ["Vida estudiantil"],
    defaultData: {
      title: "APRENDE, PARTICIPA Y VIVE NUESTRAS EXPERIENCIAS",
      items: [
        {
          title: "Actividades académicas",
          description:
            "Espacios que permiten reforzar los conocimientos adquiridos en clase mediante experiencias prácticas y participativas.",
          ...photo("activity-academic", "Estudiantes participando en una actividad académica"),
        },
        {
          title: "Actividades culturales",
          description:
            "Promovemos espacios para valorar nuestra cultura, fortalecer la identidad y compartir nuestras tradiciones.",
          ...photo("activity-cultural", "Estudiantes en una actividad cultural"),
        },
        {
          title: "Actividades deportivas",
          description:
            "La actividad física y el deporte contribuyen al bienestar, la disciplina y la integración entre nuestros estudiantes.",
          ...photo("activity-sport", "Estudiantes en una actividad deportiva"),
        },
        {
          title: "Actividades de integración",
          description:
            "Momentos para compartir, fortalecer vínculos y construir una comunidad estudiantil más cercana.",
          ...photo("activity-integration", "Estudiantes en una actividad de integración"),
        },
        {
          title: "Concursos y participación estudiantil",
          description:
            "Nuestros estudiantes tienen la oportunidad de demostrar sus capacidades, creatividad y talento en diferentes actividades.",
          ...photo("activity-contest", "Estudiantes participando en un concurso"),
        },
        {
          title: "Campañas y actividades institucionales",
          description:
            "Participación de nuestra comunidad estudiantil en iniciativas y actividades que fortalecen el compromiso con nuestra institución y nuestro entorno.",
          ...photo("activity-institutional", "Estudiantes en una campaña institucional"),
        },
      ],
    },
  },
  {
    key: "studentLife.infrastructure",
    section: "studentLife",
    sectionLabel: "Vida estudiantil",
    title: "Galería de infraestructura",
    description:
      "Encabezado y fotos del mosaico de espacios del instituto (aulas, laboratorios, biblioteca y áreas comunes).",
    pages: ["Vida estudiantil"],
    defaultData: {
      title: "ESPACIOS PENSADOS PARA TU FORMACIÓN",
      intro:
        "Contamos con espacios destinados al desarrollo de las actividades académicas y a la experiencia diaria de nuestros estudiantes.",
      note: "Conoce algunos de nuestros ambientes.",
      items: [
        {
          title: "Frente del instituto",
          category: "Áreas institucionales",
          description: "La entrada que recibe cada día a nuestra comunidad estudiantil.",
          ...photo("space-facade", "Frente del Instituto Privado Celendín"),
        },
        {
          title: "Aulas",
          category: "Aulas",
          description:
            "Ambientes pensados para el desarrollo de las clases y el trabajo en equipo.",
          ...photo("space-classrooms", "Aula del Instituto Privado Celendín"),
        },
        {
          title: "Laboratorio de cómputo",
          category: "Laboratorios",
          description: "Espacio para las clases prácticas y el uso de herramientas tecnológicas.",
          ...photo("space-computer-lab", "Laboratorio de cómputo del Instituto Privado Celendín"),
        },
        {
          title: "Patio principal",
          category: "Espacios comunes",
          description: "Un lugar para compartir, descansar y realizar actividades de integración.",
          ...photo("space-courtyard", "Patio principal del Instituto Privado Celendín"),
        },
        {
          title: "Biblioteca",
          category: "Biblioteca",
          description: "Un ambiente tranquilo para consultar material y reforzar lo aprendido.",
          ...photo("space-library", "Biblioteca del Instituto Privado Celendín"),
        },
        {
          title: "Áreas de estudio",
          category: "Áreas de estudio",
          description: "Rincones para estudiar, hacer trabajos y reunirse con compañeros.",
          ...photo("space-study-area", "Área de estudio del Instituto Privado Celendín"),
        },
        {
          title: "Zonas de convivencia",
          category: "Espacios comunes",
          description: "Espacios abiertos que facilitan el encuentro entre estudiantes.",
          ...photo("space-common-area", "Zona de convivencia del Instituto Privado Celendín"),
        },
      ],
    },
  },
];
