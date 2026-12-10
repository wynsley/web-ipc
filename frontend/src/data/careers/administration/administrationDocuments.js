import administracionImage from "@assets/images/careers/administration/ADMINISTRACION.webp";
import contabilidadImage from "@assets/images/careers/accounting/CONTABILIDAD.webp";
// El PDF oficial llega desde /admin/documentos; sin publicar se muestra unavailableMessage.
const administrationDocuments = [
  {
    id: "study-plan",
    unavailableMessage:
      "El plan de estudios de Administración de Empresas aún no está publicado. Vuelve a consultarlo pronto.",
    title: "Plan de estudios",
    description:
      "Conoce las áreas de formación y descubre cómo desarrollar una visión integral de la empresa.",
    image: contabilidadImage,
    tone: "light",
    previewImage: "/documents/administracion-plan-estudios-preview.png",
    pdfUrl: null,
  },
  {
    id: "curriculum",
    unavailableMessage:
      "La malla curricular de Administración de Empresas aún no está publicada. Vuelve a consultarla pronto.",
    title: "Malla curricular",
    description:
      "Explora las áreas de aprendizaje y empieza a imaginar tu recorrido profesional.",
    image: administracionImage,
    tone: "dark",
    previewImage: "/documents/administracion-malla-curricular-preview.png",
    pdfUrl: null,
  },
];

export { administrationDocuments };
