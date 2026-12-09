import { useEffect, useState } from "react";
import {
  FiArrowLeft,
  FiEdit3,
  FiEye,
  FiRefreshCw,
  FiRotateCcw,
} from "react-icons/fi";
import { formatLimaDateTime } from "../../../helpers/eventDates";
import { useCareersManager } from "../../../hooks/useCareersManager";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";
import { CareerEditor } from "../../molecules/careers/careerEditor";
import { CareerPreview } from "../../molecules/careers/careerPreview";
import { TabsBar } from "../../molecules/tabsBar";
import { StatusBanner } from "../../molecules/statusBanner";
import { StickyActionBar } from "../../molecules/stickyActionBar";
import { useFeedback } from "../../../context/feedbackContext";
import { ContentLiveContext } from "../../../context/contentLiveContext";
import { describeChanges, liveContentData } from "../../../helpers/contentChanges";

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
  const { confirm, notify } = useFeedback();
  const [view, setView] = useState({ slug: null, tab: "edit", source: "draft" });
  const activeSlug = manager.activeCareer?.slug ?? null;
  // Cada carrera abre en «Editar» mostrando el borrador.
  const tab = view.slug === activeSlug ? view.tab : "edit";
  const previewSource = view.slug === activeSlug ? view.source : "draft";
  const setTab = (next) => setView({ slug: activeSlug, tab: next, source: previewSource });
  const setPreviewSource = (next) => setView({ slug: activeSlug, tab, source: next });

  useEffect(() => {
    if (manager.notice) notify({ text: manager.notice });
  }, [manager.notice, notify]);
  useEffect(() => {
    if (manager.error) notify({ text: manager.error, tone: "danger" });
  }, [manager.error, notify]);

  if (manager.activeCareer && manager.draft) {
    const badge = careerBadge(manager.activeCareer);
    const live = liveContentData(manager.activeCareer);
    const canCompareLive = manager.activeCareer.published && Boolean(live);
    async function requestPublish() {
      const details = describeChanges(live, manager.draft);
      const answer = await confirm({
        title: `¿Publicar «${manager.draft.title || manager.activeCareer.slug}» en la web?`,
        message: details.length
          ? "Esto es lo que cambiará en la página de la carrera:"
          : "El editor coincide con lo que ya muestra la web: publicar no cambiará nada visible.",
        details,
        confirmText: "Publicar ahora",
        cancelText: "Seguir editando",
        secondaryText: tab === "edit" ? "Ver vista previa" : undefined,
      });
      if (answer === true) manager.publish();
      else if (answer === "secondary") setTab("preview");
    }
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
          <TabsBar
            className="mt-5"
            ariaLabel="Modos de la carrera"
            active={tab}
            disabled={manager.busy}
            onChange={setTab}
            tabs={[
              { id: "edit", label: "Editar", Icon: FiEdit3 },
              { id: "preview", label: "Vista previa", Icon: FiEye },
            ]}
          />
        </div>

        {manager.error && (
          <StatusBanner role="alert" variant="danger" text={manager.error} />
        )}

        {tab === "preview" && (
          <div className="space-y-4 rounded-xl border border-line bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Title level="h4" text="Vista previa antes de publicar" />
                <Paragraph
                  size="sm"
                  text={
                    previewSource === "published" && canCompareLive
                      ? "Esto es lo que muestra la web ahora."
                      : manager.dirty
                        ? "Incluye los cambios que aún no has guardado."
                        : "Comprueba cómo se verá la página de la carrera."
                  }
                />
              </div>
              {canCompareLive && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={previewSource === "draft" ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setPreviewSource("draft")}
                  >
                    Borrador actual
                  </Button>
                  <Button
                    type="button"
                    variant={previewSource === "published" ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setPreviewSource("published")}
                  >
                    En la web
                  </Button>
                </div>
              )}
            </div>

            <CareerPreview
              data={
                previewSource === "published" && canCompareLive ? live : manager.draft
              }
            />

            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={manager.busy}
                onClick={() => setTab("edit")}
              >
                <FiEdit3 aria-hidden="true" />
                Volver a editar
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={manager.busy}
                onClick={requestPublish}
              >
                Publicar en la web
              </Button>
            </div>
          </div>
        )}

        {tab === "edit" && (
          <div className="space-y-5 rounded-xl border border-line bg-card p-4 sm:p-5">
            <ContentLiveContext.Provider value={live}>
              <CareerEditor
                data={manager.draft}
                onChange={manager.updateDraft}
                fieldErrors={manager.fieldErrors}
                disabled={manager.busy}
              />
            </ContentLiveContext.Provider>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5">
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
                {manager.activeCareer.hasDraftChanges && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={manager.busy}
                    onClick={async () => {
                        const accepted = await confirm({
                          tone: "danger",
                          title: "¿Descartar el borrador?",
                          message:
                            "Se borrarán los cambios guardados que aún no están en la web y el editor volverá a la versión publicada (o al contenido base).",
                          confirmText: "Descartar borrador",
                        });
                        if (accepted) await manager.discardDraft();
                      }}
                  >
                    <FiRotateCcw aria-hidden="true" />
                    Descartar borrador
                  </Button>
                )}
              </div>
            </div>

            <StickyActionBar
              dirty={manager.dirty}
              busy={manager.busy}
              statusText={
                manager.dirty
                  ? "Cambios sin guardar"
                  : manager.activeCareer.hasDraftChanges
                    ? "Borrador guardado, aún no está en la web"
                    : "Sin cambios: el editor coincide con la web"
              }
              canSave={manager.dirty || manager.activeCareer.version === 0}
              onUndo={manager.resetLocal}
              onSave={manager.saveDraft}
              onPublish={requestPublish}
            />
          </div>
        )}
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
