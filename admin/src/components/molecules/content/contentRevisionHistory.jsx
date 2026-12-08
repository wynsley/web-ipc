import { useState } from "react";
import { FiChevronDown, FiChevronUp, FiRotateCcw } from "react-icons/fi";
import { formatLimaDateTime } from "../../../helpers/eventDates";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Pagination } from "../pagination";
import { ContentPreview } from "./contentPreview";

export function ContentRevisionHistory({
  blockKey,
  revisions,
  page,
  busy,
  onPageChange,
  onRestore,
}) {
  const [expanded, setExpanded] = useState(null);
  const [confirming, setConfirming] = useState(null);

  if (!revisions) {
    return (
      <Paragraph
        role="status"
        text="Cargando historial de revisiones…"
        className="mt-4"
      />
    );
  }

  if (!revisions.items.length) {
    return (
      <div className="mt-4 rounded-xl border border-line bg-card p-4 sm:p-6">
        <Paragraph text="Aún no hay revisiones publicadas para este bloque. La primera revisión se creará al pulsar «Publicar en la web»." />
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <Paragraph
        size="sm"
        text="Cada publicación queda guardada de forma inmutable. Restaurar una revisión anterior crea siempre una nueva revisión sin borrar el historial."
      />

      <ul className="grid grid-cols-1 gap-3">
        {revisions.items.map((rev) => {
          const isOpen = expanded === rev.revisionNumber;
          const isConfirming = confirming === rev.revisionNumber;

          return (
            <li
              key={rev.id}
              className="rounded-xl border border-line bg-card p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        rev.isCurrentPublished ? "success" : "institutional"
                      }
                      text={`Revisión #${rev.revisionNumber}`}
                    />
                    {rev.isCurrentPublished && (
                      <Badge variant="success" text="Vigente en la web" />
                    )}
                    {rev.restoredFromRevision && (
                      <Badge
                        variant="warning"
                        text={`Restaurado desde #${rev.restoredFromRevision}`}
                      />
                    )}
                  </div>
                  <Paragraph
                    size="sm"
                    className="text-ink"
                    text={rev.summary || "Publicación sin nota adicional."}
                  />
                  <Paragraph
                    size="sm"
                    className="text-xs"
                    text={`${formatLimaDateTime(rev.createdAt)} · ${rev.actorName}`}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setExpanded(isOpen ? null : rev.revisionNumber)
                    }
                  >
                    {isOpen ? (
                      <FiChevronUp aria-hidden="true" />
                    ) : (
                      <FiChevronDown aria-hidden="true" />
                    )}
                    {isOpen ? "Ocultar contenido" : "Ver contenido"}
                  </Button>

                  {!rev.isCurrentPublished && !isConfirming && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => setConfirming(rev.revisionNumber)}
                    >
                      <FiRotateCcw aria-hidden="true" />
                      Restaurar
                    </Button>
                  )}
                </div>
              </div>

              {isConfirming && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#f59e0b]/40 bg-[#f59e0b]/10 p-3">
                  <Paragraph
                    size="sm"
                    className="text-ink"
                    text={`¿Publicar la revisión #${rev.revisionNumber} como una nueva revisión vigente? Se descartará cualquier borrador pendiente en este bloque.`}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      onClick={async () => {
                        await onRestore(rev.revisionNumber);
                        setConfirming(null);
                      }}
                    >
                      Sí, restaurar ahora
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => setConfirming(null)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}

              {isOpen && (
                <div className="mt-4 border-t border-line pt-4">
                  <ContentPreview blockKey={blockKey} data={rev.data} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <Pagination
        page={page}
        totalPages={revisions.totalPages}
        totalItems={revisions.total}
        pageSize={revisions.pageSize}
        disabled={busy}
        onPageChange={onPageChange}
        itemLabel="revisiones"
        ariaLabel="Paginación del historial de revisiones"
      />
    </div>
  );
}
