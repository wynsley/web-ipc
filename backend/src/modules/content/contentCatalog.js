import {
  ALUMNI_STAT_ICON_KEYS,
  STAGE2_CONTENT_CATALOG,
  TIMELINE_ICON_KEYS,
  WELLBEING_ICON_KEYS,
} from "./contentCatalogStage2.js";
import { MEDIA_CONTENT_CATALOG, MEDIA_PRESET_KEYS } from "./contentCatalogMedia.js";

export { ALUMNI_STAT_ICON_KEYS, MEDIA_PRESET_KEYS, TIMELINE_ICON_KEYS, WELLBEING_ICON_KEYS };

export const CONTENT_SECTIONS = [
  { id: "all", label: "Todos" },
  { id: "general", label: "Sitio y contacto" },
  { id: "home", label: "Inicio" },
  { id: "admissions", label: "Admisión" },
  { id: "about", label: "Nosotros" },
  { id: "alumni", label: "Egresados" },
  { id: "studentLife", label: "Vida estudiantil" },
];

export const AGREEMENT_ICON_KEYS = [
  "buildings",
  "student",
  "teacher",
  "users",
  "monitor",
  "laptop",
];

const [HOME_HERO, ...STUDENT_LIFE_GALLERIES] = MEDIA_CONTENT_CATALOG;

export const CONTENT_CATALOG = [
  {
    key: "site.contact",
    section: "general",
    sectionLabel: "Sitio y contacto",
    title: "Contacto, sede, horarios y redes",
    description:
      "Dirección institucional, horarios de atención, turnos, enlace de Q10, WhatsApp y redes sociales mostrados en todo el sitio.",
    pages: ["Encabezado", "Pie de página", "Botones flotantes"],
    defaultData: {
      address: "Jr. Dos de Mayo 1390, Celendín - Cajamarca",
      mapsUrl: "https://maps.app.goo.gl/nRQtEvBvmhKf3xLS6",
      headerSchedule: "Lunes - Viernes 8:30 AM - 10:30 PM",
      scheduleDays: "Lunes a Viernes",
      scheduleHours: "8:30 a. m. – 10:30 p. m.",
      shiftsLabel: "Mañana, Tarde y Noche",
      phone: "946 795 283",
      whatsappNumber: "51946795283",
      email: "",
      q10Url:
        "https://site2.q10.com/login?ReturnUrl=%2F&aplentId=14592cc7-5820-4c56-a61c-35fdc90579ed",
      facebookUrl: "",
      instagramUrl: "",
      tiktokUrl: "",
    },
  },
  HOME_HERO,
  {
    key: "admissions.fees",
    section: "admissions",
    sectionLabel: "Admisión",
    title: "Costos académicos",
    description:
      "Importes de inscripción, matrícula y mensualidad mostrados en la portada de Admisión y en el bloque de Admisión de Inicio.",
    pages: ["Inicio", "Admisión"],
    defaultData: {
      sectionTitle: "Inversión en tu formación",
      homeCardTitle: "Nuestros Servicios",
      currency: "S/",
      items: [
        { label: "Inscripción", amount: 100 },
        { label: "Matrícula", amount: 100 },
        { label: "Mensualidad", amount: 200 },
      ],
      footnote: "",
    },
  },
  {
    key: "home.stats",
    section: "home",
    sectionLabel: "Inicio",
    title: "Cifras institucionales",
    description:
      "Tres indicadores institucionales destacados en la sección de presentación de Inicio y en la portada de Vida estudiantil.",
    pages: ["Inicio", "Vida estudiantil"],
    defaultData: {
      items: [
        { value: 500, prefix: "+", suffix: "", description: "Estudiantes" },
        { value: 4, prefix: "", suffix: "", description: "Carreras Profesionales" },
        { value: 19, prefix: "+", suffix: "", description: "Años formando profesionales" },
      ],
    },
  },
  {
    key: "admissions.process",
    section: "admissions",
    sectionLabel: "Admisión",
    title: "Guía del proceso de admisión",
    description:
      "Requisitos para postular, pasos del proceso, modalidad de estudios y turnos disponibles en la página de Admisión.",
    pages: ["Admisión"],
    defaultData: {
      requirements: [
        "Ficha de inscripción.",
        "Fotocopia de DNI.",
        "Constancia de pago de los derechos de admisión.",
        "Certificado de estudios de la institución de procedencia (original).",
      ],
      steps: [
        {
          title: "Completa tu inscripción",
          description: "Reúne tus documentos y completa la ficha de inscripción.",
        },
        {
          title: "Realiza el pago",
          description: "Conserva la constancia de pago de los derechos de admisión.",
        },
        {
          title: "Rinde el examen",
          description: "Prepárate y participa en el examen de admisión.",
        },
        {
          title: "Obtén tu resultado",
          description: "Consulta el resultado de tu evaluación.",
        },
      ],
      modality: "Presencial",
      modalityDescription: "Todas nuestras carreras se desarrollan de manera presencial.",
      shifts: ["Mañana", "Tarde", "Noche"],
    },
  },
  {
    key: "about.identity",
    section: "about",
    sectionLabel: "Nosotros",
    title: "Misión, visión y valores",
    description:
      "Declaración institucional de misión, visión y catálogo de valores mostrados en la página Nosotros.",
    pages: ["Nosotros"],
    defaultData: {
      missionTitle: "Misión",
      missionText:
        "Formar profesionales técnicos competentes, éticos e innovadores mediante una educación práctica de calidad y adaptada a las exigencias del mercado laboral, impulsando el desarrollo socioeconómico de la región a través de la tecnología, la sostenibilidad y el emprendimiento.",
      visionTitle: "Visión",
      visionText:
        "Ser reconocida como una institución superior técnica líder en excelencia académica e innovación tecnológica, referente por la alta empleabilidad de sus egresados, la calidad de sus alianzas estratégicas con el sector productivo y su contribución al desarrollo sostenible del país.",
      valuesIntro:
        "Nuestra institución tiene el propósito de constituir una comunidad educativa basada en valores, tales como:",
      values: [
        {
          title: "Respeto",
          text: "Valoramos a cada persona, sus ideas y su diversidad.",
        },
        {
          title: "Responsabilidad",
          text: "Cumplimos nuestros compromisos y respondemos por lo que hacemos.",
        },
        {
          title: "Integridad",
          text: "Actuamos con honestidad y transparencia en todo momento.",
        },
        {
          title: "Excelencia",
          text: "Buscamos la mejora continua en cada proceso académico.",
        },
        {
          title: "Innovación",
          text: "Incorporamos nuevas ideas y tecnología para enseñar mejor.",
        },
        {
          title: "Solidaridad",
          text: "Apoyamos a nuestra comunidad y a quienes más lo necesitan.",
        },
      ],
    },
  },
  {
    key: "home.agreements",
    section: "home",
    sectionLabel: "Inicio",
    title: "Convenios institucionales",
    description:
      "Aliados académicos e institucionales presentados en el carrusel de convenios de la página de Inicio.",
    pages: ["Inicio"],
    defaultData: {
      items: [
        {
          title: "UPN",
          description: "Universidad Privada del Norte — formación profesional de calidad.",
          iconKey: "buildings",
        },
        {
          title: "Coronel Cortegana",
          description: "Institución educativa con historia y compromiso académico.",
          iconKey: "student",
        },
        {
          title: "Pedro Paula",
          description: "Centro educativo enfocado en el desarrollo integral del estudiante.",
          iconKey: "teacher",
        },
        {
          title: "AMM",
          description: "Asociación comprometida con la excelencia y la innovación educativa.",
          iconKey: "users",
        },
        {
          title: "IDAT",
          description: "Instituto de diseño y tecnología con enfoque aplicado y práctico.",
          iconKey: "monitor",
        },
        {
          title: "Cibertec",
          description: "Instituto tecnológico líder en carreras técnicas y digitales.",
          iconKey: "laptop",
        },
      ],
    },
  },
  ...STAGE2_CONTENT_CATALOG,
  ...STUDENT_LIFE_GALLERIES,
];

const catalogMap = new Map(CONTENT_CATALOG.map((item) => [item.key, item]));

export function getBlockDefinition(key) {
  return catalogMap.get(key) ?? null;
}

export function isValidContentSection(section) {
  return CONTENT_SECTIONS.some((item) => item.id === section);
}
