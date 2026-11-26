export const DOCUMENT_CATEGORIES = [
  { id: "all", label: "Todos" },
  { id: "careers", label: "Carreras" },
  { id: "alumni", label: "Titulación y egresados" },
];

export const DOCUMENT_SLOTS = [
  {
    slotKey: "administration.study_plan",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "administration",
    careerLabel: "Administración de Empresas",
    pageLabel: "Administración de Empresas",
    defaultTitle: "Plan de estudios",
    defaultDescription:
      "Conoce las áreas de formación y descubre cómo desarrollar una visión integral de la empresa.",
  },
  {
    slotKey: "administration.curriculum",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "administration",
    careerLabel: "Administración de Empresas",
    pageLabel: "Administración de Empresas",
    defaultTitle: "Malla curricular",
    defaultDescription:
      "Explora las áreas de aprendizaje y la secuencia oficial de ciclos de Administración de Empresas.",
  },
  {
    slotKey: "accounting.study_plan",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "accounting",
    careerLabel: "Contabilidad",
    pageLabel: "Contabilidad",
    defaultTitle: "Plan de estudios",
    defaultDescription:
      "Documento oficial con competencias, cursos y formación contable, tributaria y financiera.",
  },
  {
    slotKey: "accounting.curriculum",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "accounting",
    careerLabel: "Contabilidad",
    pageLabel: "Contabilidad",
    defaultTitle: "Malla curricular",
    defaultDescription:
      "Distribución oficial de los seis ciclos académicos de la carrera de Contabilidad.",
  },
  {
    slotKey: "computer_science.study_plan",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "computer-science",
    careerLabel: "Computación e Informática",
    pageLabel: "Computación e Informática",
    defaultTitle: "Plan de estudios",
    defaultDescription:
      "Documento oficial con las competencias, unidades didácticas y módulos de Computación e Informática.",
  },
  {
    slotKey: "computer_science.curriculum",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "computer-science",
    careerLabel: "Computación e Informática",
    pageLabel: "Computación e Informática",
    defaultTitle: "Malla curricular",
    defaultDescription:
      "Organización oficial por ciclos y módulos formativos de Computación e Informática.",
  },
  {
    slotKey: "language_translation.study_plan",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "language-translation",
    careerLabel: "Traducción de Idiomas",
    pageLabel: "Traducción de Idiomas",
    defaultTitle: "Plan de estudios",
    defaultDescription:
      "Plan oficial de capacidades, niveles de idioma y módulos de Traducción de Idiomas.",
  },
  {
    slotKey: "language_translation.curriculum",
    category: "careers",
    categoryLabel: "Carreras",
    careerSlug: "language-translation",
    careerLabel: "Traducción de Idiomas",
    pageLabel: "Traducción de Idiomas",
    defaultTitle: "Malla curricular",
    defaultDescription:
      "Distribución oficial por ciclos académicos de la carrera de Traducción de Idiomas.",
  },
  {
    slotKey: "alumni.requirements",
    category: "alumni",
    categoryLabel: "Titulación y egresados",
    careerSlug: null,
    careerLabel: null,
    pageLabel: "Egresados · Titulación",
    defaultTitle: "Requisitos",
    defaultDescription:
      "Conoce los documentos y condiciones necesarias para iniciar tu proceso de titulación sin contratiempos.",
  },
  {
    slotKey: "alumni.processes",
    category: "alumni",
    categoryLabel: "Titulación y egresados",
    careerSlug: null,
    careerLabel: null,
    pageLabel: "Egresados · Titulación",
    defaultTitle: "Procesos",
    defaultDescription:
      "Sigue paso a paso el procedimiento oficial, acompañado en todo momento por nuestro equipo académico especializado.",
  },
  {
    slotKey: "alumni.schedule",
    category: "alumni",
    categoryLabel: "Titulación y egresados",
    careerSlug: null,
    careerLabel: null,
    pageLabel: "Egresados · Titulación",
    defaultTitle: "Cronogramas",
    defaultDescription:
      "Consulta las fechas, plazos y cronogramas vigentes para cada etapa del proceso de titulación.",
  },
];

const slotMap = new Map(DOCUMENT_SLOTS.map((slot) => [slot.slotKey, slot]));

export function getDocumentSlot(slotKey) {
  return slotMap.get(slotKey) ?? null;
}

export function isValidDocumentCategory(category) {
  return DOCUMENT_CATEGORIES.some((item) => item.id === category);
}
