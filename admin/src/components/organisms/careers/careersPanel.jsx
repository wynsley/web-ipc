import { useState } from "react";
import {
  FiArrowLeft,
  FiEdit3,
  FiRefreshCw,
  FiRotateCcw,
  FiSave,
  FiUploadCloud,
} from "react-icons/fi";
import { formatLimaDateTime } from "../../../helpers/eventDates";
import { useCareersManager } from "../../../hooks/useCareersManager";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";
import { CareerEditor } from "../../molecules/careers/careerEditor";
import { StatusBanner } from "../../molecules/statusBanner";

function careerBadge(career) {
  if (career.published && career.hasDraftChanges) {
    return { label: "Publicado · Borrador pendiente", variant: "warning" };
  }
  if (career.published) return { label: "Publicado", variant: "success" };
  if (career.hasDraftChanges) {
    return { label: "Borrador sin publicar", variant: "institutional" };
  }
  return { label: "Usa contenido base", variant: "neutral" };
}

export function CareersPanel() {
  const manager = useCareersManager();
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  if (manager.activeCareer && manager.draft) {
    const badge = careerBadge(manager.activeCareer);
    return (
      <div className="mt-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={manager.busy}
            onClick={manager.closeCareer}
          >
            <FiArrowLeft aria-hidden="true" />
            Volver a las 4 carreras
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={manager.busy}
            onClick={manager.reload}
          >
            <FiRefreshCw aria-hidden="true" />
            Recargar
          </Button>
        </div>

        <div className="rounded-xl border border-line bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={badge.variant} text={badge.label} />
            <Badge variant="neutral" text={manager.activeCareer.routePath} />
            {manager.dirty && (
              <Badge variant="warning" text="Cambios sin guardar en memoria" />
            )}
          </div>
          <Title
            level="h3"
            text={manager.draft.title || manager.activeCareer.slug}
            className="mt-2"
          />
          <Paragraph
            size="sm"
            text="Los cambios solo se muestran al público al pulsar «Publicar en la web». Los PDFs oficiales de esta carrera se gestionan en Documentos PDF."
            className="mt-1"
          />
        </div>

        {manager.notice && (
          <StatusBanner role="status" variant="success" text={manager.notice} />
        )}
        {manager.error && (
          <StatusBanner role="alert" variant="danger" text={manager.error} />
        )}

        <div className="space-y-5 rounded-xl border border-line bg-card p-4 sm:p-5">
          <CareerEditor
            data={manager.draft}
            onChange={manager.updateDraft}
            fieldErrors={manager.fieldErrors}
            disabled={manager.busy}
          />

          <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button
                type="button"
                variant="primary"
                disabled={manager.busy}
                onClick={manager.publish}
              >
                <FiUploadCloud aria-hidden="true" />
                {manager.busy ? "Guardando…" : "Publicar en la web"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={
                  manager.busy ||
                  (!manager.dirty && manager.activeCareer.version > 0)
                }
                onClick={manager.saveDraft}
              >
                <FiSave aria-hidden="true" />
                Guardar borrador
              </Button>
              {manager.dirty && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={manager.busy}
                  onClick={manager.resetLocal}
                >
                  Deshacer cambios locales
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="link"
                size="sm"
                disabled={manager.busy}
                onClick={manager.loadDefaults}
              >
                Cargar textos base
              </Button>
              {manager.activeCareer.hasDraftChanges && !confirmDiscard && (
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={manager.busy}
                  onClick={() => setConfirmDiscard(true)}
                >
                  <FiRotateCcw aria-hidden="true" />
                  Descartar borrador
                </Button>
              )}
            </div>
          </div>

          {confirmDiscard && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#f87171]/40 bg-[#ef4444]/10 p-3">
              <Paragraph
                size="sm"
                className="text-ink"
                text="¿Descartar el borrador guardado y volver a la versión publicada (o base)?"
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  disabled={manager.busy}
                  onClick={async () => {
                    await manager.discardDraft();
                    setConfirmDiscard(false);
                  }}
                >
                  Sí, descartar
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={manager.busy}
                  onClick={() => setConfirmDiscard(false)}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Title level="h3" text="Oferta académica — 4 carreras oficiales" />
          <Paragraph
            size="sm"
            className="mt-0.5 max-w-3xl"
            text="Edita la presentación, áreas de aprendizaje, campo laboral, beneficios y ciclos de cada carrera. Los slugs públicos y las opciones del formulario se conservan intactos."
          />
        </div>
        {manager.catalog?.counts && (
          <Badge
            variant="success"
            text={`${manager.catalog.counts.published} de ${manager.catalog.counts.all} publicadas`}
          />
        )}
      </div>

      {manager.error && (
        <StatusBanner
          role="alert"
          variant="danger"
          text={manager.error}
          className="mt-4"
        />
      )}

      {manager.loading && !manager.catalog && (
        <Paragraph
          role="status"
          text="Cargando catálogo de carreras…"
          className="mt-4"
        />
      )}

      {manager.catalog && (
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {manager.catalog.items.map((career) => {
            const badge = careerBadge(career);
            const active = career.draftData;
            return (
              <li
                key={career.slug}
                className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-card p-4 sm:p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-colors hover:border-blue-light/40"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="neutral" text={career.routePath} />
                    <Badge variant={badge.variant} text={badge.label} />
                  </div>
                  <div>
                    <Title level="h4" text={active.title} />
                    <Paragraph
                      size="sm"
                      text={active.shortSummary}
                      className="mt-1 line-clamp-3"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 font-poppins text-xs text-muted">
                    <span>{active.duration}</span>
                    <span>·</span>
                    <span>{active.modality}</span>
                    <span>·</span>
                    <span>{active.learningAreas.length} áreas</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <span className="font-poppins text-xs text-muted">
                    {career.publishedAt
                      ? `Publicado: ${formatLimaDateTime(career.publishedAt)}`
                      : "Usa contenido base"}
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={manager.busy}
                    onClick={() => manager.openCareer(career.slug)}
                  >
                    <FiEdit3 aria-hidden="true" />
                    Editar carrera
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
