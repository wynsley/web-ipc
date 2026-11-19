import {
  FiCalendar,
  FiFileText,
  FiImage,
  FiInbox,
  FiShield,
  FiUsers,
} from "react-icons/fi";

export const WORKSPACE_AREAS = [
  {
    slug: "cuentas",
    path: "/cuentas",
    Icon: FiUsers,
    title: "Cuentas y accesos",
    description: "Invitaciones de personal, activación y control de acceso.",
    roles: ["admin"],
  },
  {
    slug: "eventos",
    path: "/eventos",
    Icon: FiCalendar,
    title: "Eventos",
    description: "Crea borradores y publica actividades en la agenda del IPC.",
    roles: ["admin", "events"],
  },
  {
    slug: "admision",
    path: "/admision/consultas",
    Icon: FiInbox,
    title: "Consultas de admisión",
    description:
      "Solicitudes recibidas desde los formularios web, seguimiento y respuestas.",
    roles: ["admin", "admissions"],
  },
  {
    slug: "convocatoria",
    path: "/admision/convocatoria",
    Icon: FiImage,
    title: "Convocatoria y afiche",
    description:
      "Afiche diseñado de la convocatoria vigente, fecha del examen e información pública.",
    roles: ["admin", "admissions"],
  },
  {
    slug: "contenido",
    pending: true,
    path: "/contenido",
    Icon: FiFileText,
    title: "Contenido",
    description: "Información institucional, carreras, documentos e historial.",
    roles: ["admin"],
  },
  {
    slug: "auditoria",
    path: "/auditoria",
    Icon: FiShield,
    title: "Auditoría",
    description:
      "Registro de operaciones administrativas y eventos de seguridad.",
    roles: ["admin"],
  },
];

export const ROLE_LABELS = {
  admin: "Administración",
  admissions: "Admisión",
  events: "Eventos",
};
