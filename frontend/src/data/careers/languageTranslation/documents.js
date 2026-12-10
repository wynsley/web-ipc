import { translationImages } from "./images";

// El PDF oficial llega desde /admin/documentos; sin publicar se muestra unavailableMessage.
const translationDocuments = [
  {
    id: "translation-plan",
    unavailableMessage:
      "El plan de estudios de Traducción de Idiomas aún no está publicado. Vuelve a consultarlo pronto.",
    title: "Plan de estudios",
    description:
      "Explora las capacidades y experiencias de aprendizaje que desarrollarás durante la carrera.",
    image: translationImages.studyPlan,
    tone: "light",
    pdfUrl: null,
  },
  {
    id: "translation-curriculum",
    unavailableMessage:
      "La malla curricular de Traducción de Idiomas aún no está publicada. Vuelve a consultarla pronto.",
    title: "Malla curricular",
    description:
      "Consulta la organización de la carrera por ciclos y asignaturas.",
    image: translationImages.curriculum,
    tone: "dark",
    pdfUrl: null,
  },
];

export { translationDocuments };
