// Hero de Inicio y galerías de Vida estudiantil: contenido base y resolución de
// lo publicado desde /admin. Cada foto es una imagen de la Biblioteca (imageUrl)
// o una foto base del sitio (preset), resuelta con el mapa que recibe cada función.

const photo = (preset, alt) => ({ imageUrl: "", preset, alt })

export const DEFAULT_HOME_HERO = {
  eyebrow: "¡Tu futuro comienza aquí!",
  title: "DESCUBRE NUESTRAS CARRERAS",
  slides: [
    photo("hero-campus", "Infraestructura del instituto"),
    photo("hero-digital", "Escena ilustrativa de aprendizaje digital"),
    photo("hero-team", "Escena ilustrativa de un proyecto de gestión en equipo"),
    photo("hero-languages", "Escena ilustrativa de práctica de interpretación"),
  ],
}

export const DEFAULT_STUDENT_LIFE_ACTIVITIES = {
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
}

export const DEFAULT_STUDENT_LIFE_INFRASTRUCTURE = {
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
      description: "Ambientes pensados para el desarrollo de las clases y el trabajo en equipo.",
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
}

// Imagen de la Biblioteca o, si no hay, la foto base. Sin ninguna, el átomo
// Image muestra el fondo institucional.
export function resolvePhotoSrc(item, presets) {
  return item?.imageUrl || presets?.[item?.preset] || ""
}

const hasItems = (value, key, min = 1) =>
  Array.isArray(value?.[key]) && value[key].length >= min

export function resolveHomeHero(published, presets) {
  const source = hasItems(published, "slides")
    ? { ...DEFAULT_HOME_HERO, ...published }
    : DEFAULT_HOME_HERO
  return {
    eyebrow: source.eyebrow || DEFAULT_HOME_HERO.eyebrow,
    title: source.title || DEFAULT_HOME_HERO.title,
    slides: source.slides.map((slide) => ({
      src: resolvePhotoSrc(slide, presets),
      crop: slide.imageCrop,
      alt: slide.alt || "",
    })),
  }
}

export function resolveStudentLifeActivities(published, presets) {
  const source = hasItems(published, "items")
    ? { ...DEFAULT_STUDENT_LIFE_ACTIVITIES, ...published }
    : DEFAULT_STUDENT_LIFE_ACTIVITIES
  return {
    title: source.title || DEFAULT_STUDENT_LIFE_ACTIVITIES.title,
    items: source.items.map((item, index) => ({
      id: index + 1,
      title: item.title,
      description: item.description,
      image: resolvePhotoSrc(item, presets),
      imageCrop: item.imageCrop,
      alt: item.alt || item.title,
    })),
  }
}

export function resolveStudentLifeInfrastructure(published, presets) {
  const source = hasItems(published, "items")
    ? { ...DEFAULT_STUDENT_LIFE_INFRASTRUCTURE, ...published }
    : DEFAULT_STUDENT_LIFE_INFRASTRUCTURE
  const spaces = source.items.map((item, index) => ({
    id: `space-${index + 1}`,
    category: item.category,
    title: item.title,
    description: item.description,
    image: resolvePhotoSrc(item, presets),
    imageCrop: item.imageCrop,
    alt: item.alt || item.title,
  }))
  return {
    title: source.title,
    intro: source.intro,
    note: source.note ?? "",
    spaces,
    // Línea de categorías bajo el mosaico, sin repetir y en orden de aparición.
    categories: [...new Set(spaces.map((space) => space.category))],
  }
}
