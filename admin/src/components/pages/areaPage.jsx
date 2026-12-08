import { lazy, Suspense } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { Badge } from "../atoms/badge";
import { Link } from "../atoms/links";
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
  return (
    <section className="md:pt-5">
      <Link to="/" className="min-h-10">
        <FiArrowLeft aria-hidden="true" />
        Volver al escritorio
      </Link>
      <div className="mt-4 border-b border-line pb-6">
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
        <Paragraph text={description} className="mt-1.5 max-w-2xl" />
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
          <Panel admin={admin} />
        </Suspense>
      )}
    </section>
  );
}
