import { translationImages } from "./images";

const referencePdf = "/documents/languageTranslation/traduccion-referencia.pdf";

const translationDocuments = [
  {
    id: "translation-plan",
    unavailableMessage:
      "El plan de estudios de Traducción de Idiomas aún no está publicado. Vuelve a consultarlo pronto.",
    title: "Plan de estudios",
    description:
      "Explora una propuesta ilustrativa de capacidades y experiencias de aprendizaje en la página 1. No es un plan oficial.",
    image: translationImages.studyPlan,
    tone: "light",
    pdfUrl: referencePdf,
    isReference: true,
  },
  {
    id: "translation-curriculum",
    unavailableMessage:
      "La malla curricular de Traducción de Idiomas aún no está publicada. Vuelve a consultarla pronto.",
    title: "Malla curricular",
    description:
      "Consulta una organización ficticia por etapas en la página 2. No representa ciclos, créditos ni asignaturas aprobadas.",
    image: translationImages.curriculum,
    tone: "dark",
    pdfUrl: referencePdf,
    isReference: true,
  },
];

export { translationDocuments };
