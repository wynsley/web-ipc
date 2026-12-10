import { lazy, Suspense, useState } from "react";
import { AreaCrumbContext } from "../../context/areaCrumbContext";
import { Badge } from "../atoms/badge";
import { Breadcrumbs } from "../molecules/breadcrumbs";
import { Paragraph } from "../atoms/paragraph";
import { Title } from "../atoms/titles";

// Cada panel se descarga solo al abrir su área (code splitting).
const lazyPanel = (loader, name) =>
  lazy(() => loader().then((module) => ({ default: module[name] })));

const PANELS = {
  cuentas: lazyPanel(
    () => import("../organisms/admin/accountInvitations"),
    "AccountInvitations",
  ),
  admision: lazyPanel(
    () => import("../organisms/admissions/admissionsPanel"),
    "AdmissionsPanel",
  ),
  convocatoria: lazyPanel(
    () => import("../organisms/admissions/admissionCampaignsPanel"),
    "AdmissionCampaignsPanel",
  ),
  eventos: lazyPanel(
    () => import("../organisms/events/eventsPanel"),
    "EventsPanel",
  ),
  contenido: lazyPanel(
    () => import("../organisms/content/contentPanel"),
    "ContentPanel",
  ),
  carreras: lazyPanel(
    () => import("../organisms/careers/careersPanel"),
    "CareersPanel",
  ),
  documentos: lazyPanel(
    () => import("../organisms/documents/documentsPanel"),
    "DocumentsPanel",
  ),
  medios: lazyPanel(() => import("../organisms/media/mediaPanel"), "MediaPanel"),
  auditoria: lazyPanel(
    () => import("../organisms/audit/auditPanel"),
    "AuditPanel",
  ),
};

export function AreaPage({ area, admin }) {
  const { Icon, title, description, slug, scopeLabel, scopeVariant } = area;
  const Panel = PANELS[slug];
  const [crumb, setCrumb] = useState(null);
  const crumbs = [
    { label: "Escritorio", to: "/" },
    { label: title, to: area.path },
    ...(crumb ? [{ label: crumb }] : []),
  ];
  return (
    <section className="md:pt-5">
      <Breadcrumbs items={crumbs} />
      <div className={`mt-3 border-b border-line ${crumb ? "pb-4" : "pb-6"}`}>
        <div className="flex flex-wrap items-center gap-3">
          <Icon aria-hidden="true" className="text-xl text-blue-light" />
          <Title level="h2" text={title} />
          {admin?.role === "admin" && scopeLabel && (
            <Badge variant={scopeVariant || "neutral"} text={scopeLabel} />
          )}
          {area.pending && (
            <Badge variant="warning" text="Esta área está en preparación." />
          )}
        </div>
        {/* Con un elemento abierto basta la ruta: la descripción del área sobra. */}
        {!crumb && (
          <Paragraph text={description} className="mt-1.5 max-w-2xl" />
        )}
      </div>
      {Panel && (
        <Suspense
          fallback={
            <Paragraph
              role="status"
              size="sm"
              text="Cargando área…"
              className="mt-6"
            />
          }
        >
          <AreaCrumbContext.Provider value={setCrumb}>
            <Panel admin={admin} />
          </AreaCrumbContext.Provider>
        </Suspense>
      )}
    </section>
  );
}
