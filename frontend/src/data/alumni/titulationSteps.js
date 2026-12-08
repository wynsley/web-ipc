import { FaClipboardCheck, FaRoute, FaCalendarDays } from "react-icons/fa6";

export const TITULATION_STEPS = [
  {
    icon: FaClipboardCheck,
    title: "Requisitos",
    description:
      "Conoce los documentos y condiciones necesarias para iniciar tu proceso de titulación sin contratiempos.",
    linkText: "Ver Aquí",
    pdfUrl: "/pdfs/taller.pdf",
    unavailableMessage:
      "Los requisitos de titulación aún no están publicados. Vuelve a consultarlos pronto.",
    variant: "white",
  },
  {
    icon: FaRoute,
    title: "Procesos",
    description:
      "Sigue paso a paso el procedimiento oficial, acompañado en todo momento por nuestro equipo académico especializado.",
    linkText: "Ver Aquí",
    pdfUrl: "/pdfs/taller.pdf",
    unavailableMessage:
      "Los procesos de titulación aún no están publicados. Vuelve a consultarlos pronto.",
    variant: "blue-deep",
    raised: true,
  },
  {
    icon: FaCalendarDays,
    title: "Cronogramas",
    description:
      "Consulta las fechas, plazos y cronogramas vigentes para cada etapa del proceso de titulación.",
    linkText: "Ver Aquí",
    pdfUrl: "/pdfs/cronograma.pdf",
    unavailableMessage:
      "El cronograma de titulación aún no está publicado. Vuelve a consultarlo pronto.",
    variant: "blue-dark",
  },
];
