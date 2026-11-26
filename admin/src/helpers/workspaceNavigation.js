export const WORKSPACE_GROUPS = [
  {
    id: "site",
    navLabel: "Sitio web",
    title: "Sitio y contenido institucional",
    description:
      "Información general del IPC administrada directamente por Administración.",
  },
  {
    id: "operations",
    navLabel: "Áreas operativas",
    title: "Áreas operativas (supervisión y respaldo)",
    description:
      "Módulos con personal dedicado de Admisión y Eventos, accesibles también para supervisión o respaldo.",
  },
  {
    id: "governance",
    navLabel: "Seguridad",
    title: "Administración y seguridad",
    description:
      "Cuentas del personal, permisos de acceso y registro completo de auditoría.",
  },
];

export function groupAreasForRole(areas, role) {
  const visible = areas.filter((area) => area.roles.includes(role));
  const groups = WORKSPACE_GROUPS.map((group) => ({
    ...group,
    areas: visible.filter((area) => area.group === group.id),
  })).filter((group) => group.areas.length > 0);

  return {
    groups,
    showGroupHeadings: groups.length > 1,
  };
}
