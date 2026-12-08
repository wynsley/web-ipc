import { CONTENT_SECTION_TABS } from "../../../helpers/contentMeta";
import { useContentManager } from "../../../hooks/useContentManager";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";
import { ContentBlockCard } from "../../molecules/content/contentBlockCard";
import { StatusBanner } from "../../molecules/statusBanner";
import { TabsBar } from "../../molecules/tabsBar";
import { ContentBlockWorkspace } from "./contentBlockWorkspace";

export function ContentPanel() {
  const manager = useContentManager();

  if (manager.activeBlock && manager.draft) {
    return (
      <ContentBlockWorkspace
        block={manager.activeBlock}
        draft={manager.draft}
        dirty={manager.dirty}
        workspaceTab={manager.workspaceTab}
        summary={manager.summary}
        revisions={manager.revisions}
        revisionsPage={manager.revisionsPage}
        busy={manager.busy}
        error={manager.error}
        fieldErrors={manager.fieldErrors}
        notice={manager.notice}
        onSummaryChange={manager.setSummary}
        onBack={manager.closeBlock}
        onTabChange={manager.changeWorkspaceTab}
        onDraftChange={manager.updateDraft}
        onSaveDraft={manager.saveDraft}
        onPublish={manager.publish}
        onDiscardDraft={manager.discardDraft}
        onRestoreRevision={manager.restoreRevision}
        onRevisionsPageChange={manager.goToRevisionsPage}
        onReload={manager.reloadActiveBlock}
        onResetLocal={manager.resetLocalEdits}
        onLoadDefaults={manager.loadDefaultsIntoDraft}
      />
    );
  }

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Title level="h3" text="Bloques institucionales editables" />
          <Paragraph
            size="sm"
            className="mt-0.5 max-w-3xl"
            text="Edita la información oficial del sitio con campos controlados, borrador separado, vista previa e historial restaurable. Los cambios solo aparecen en la web pública al pulsar «Publicar en la web»."
          />
        </div>

        {manager.catalog?.counts && (
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="success"
              text={`${manager.catalog.counts.published} de ${manager.catalog.counts.all} publicados`}
            />
            {manager.catalog.counts.withDrafts > 0 && (
              <Badge
                variant="warning"
                text={`${manager.catalog.counts.withDrafts} con borrador pendiente`}
              />
            )}
          </div>
        )}
      </div>

      <TabsBar
        className="mt-4"
        ariaLabel="Filtrar bloques por sección"
        active={manager.section}
        counts={manager.catalog?.counts}
        disabled={manager.loading || manager.busy}
        onChange={manager.selectSection}
        tabs={CONTENT_SECTION_TABS}
      />

      {manager.notice && (
        <StatusBanner
          role="status"
          variant="success"
          text={manager.notice}
          className="mt-4"
        />
      )}

      {manager.error && (
        <div role="alert" className="mt-4 space-y-2">
          <StatusBanner variant="danger" text={manager.error} />
          <Button
            type="button"
            variant="link"
            text="Reintentar"
            onClick={manager.reloadActiveBlock}
          />
        </div>
      )}

      {manager.loading && !manager.catalog && (
        <Paragraph
          role="status"
          text="Cargando catálogo de contenido institucional…"
          className="mt-4"
        />
      )}

      {manager.catalog && (
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {manager.catalog.items.map((block) => (
            <ContentBlockCard
              key={block.key}
              block={block}
              disabled={manager.busy}
              onOpen={manager.openBlock}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
