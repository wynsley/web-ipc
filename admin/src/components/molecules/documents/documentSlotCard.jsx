import { useId, useState } from "react";
import {
  FiCheck,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";
import { formatLimaDateTime } from "../../../helpers/eventDates";
import { formatFileSize } from "../../../helpers/imageValidation";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Input } from "../../atoms/input";
import { Label } from "../../atoms/label";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";
import { Field } from "../field";
import { TextareaField } from "../textareaField";
import { useFeedback } from "../../../context/feedbackContext";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

function statusBadge(doc) {
  if (doc.status === "published" && doc.hasPendingFile)
    return { label: "Publicado · nueva versión pendiente", variant: "warning" };
  if (doc.status === "published")
    return { label: "Publicado oficial", variant: "success" };
  if (doc.status === "draft")
    return { label: "Borrador privado", variant: "warning" };
  return { label: "Sin PDF oficial (usa referencia)", variant: "neutral" };
}

export function DocumentSlotCard({
  doc,
  busy,
  onUpload,
  onSaveMeta,
  onPublish,
  onUnpublish,
  onDelete,
  onDiscardPending,
  onPreview,
}) {
  const inputId = useId();
  const [editing, setEditing] = useState(false);
  const { confirm } = useFeedback();
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState(doc.title);
  const [description, setDescription] = useState(doc.description);
  const [localError, setLocalError] = useState("");

  const badge = statusBadge(doc);

  function acceptPdf(file) {
    if (!file || busy) return;
    setLocalError("");
    const isPdf =
      file.type === "application/pdf" ||
      file.name?.toLowerCase().endsWith(".pdf");
    if (!isPdf || !file.size || file.size > MAX_PDF_BYTES) {
      setLocalError("Selecciona un archivo PDF válido de hasta 10 MB.");
      return;
    }
    onUpload(doc.slotKey, file);
  }

  function startEdit() {
    setTitle(doc.title);
    setDescription(doc.description);
    setLocalError("");
    setEditing(true);
  }

  async function submitMeta(event) {
    event.preventDefault();
    setLocalError("");
    const ok = await onSaveMeta(doc, {
      title: title.trim(),
      description: description.trim(),
    });
    if (ok) setEditing(false);
  }

  return (
    <li
      onDragOver={(event) => {
        if (busy) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        acceptPdf(event.dataTransfer?.files?.[0]);
      }}
      className={`flex flex-col justify-between gap-4 rounded-xl border p-5 transition-colors ${
        dragging
          ? "border-blue-light bg-blue/10"
          : "border-line bg-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
      }`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="institutional" text={doc.pageLabel} />
          <Badge variant={badge.variant} text={badge.label} />
        </div>

        <div>
          <Title level="h4" text={doc.title} />
          <Paragraph size="sm" text={doc.description} className="mt-1" />
        </div>

        {doc.hasFile ? (
          <div className="rounded-lg border border-line bg-soft/60 p-3 font-poppins text-xs">
            <div className="flex items-center gap-2 font-semibold text-ink">
              <FiFileText aria-hidden="true" className="shrink-0 text-blue-light" />
              <span className="truncate">{doc.fileName}</span>
              <span className="shrink-0 text-muted">
                ({formatFileSize(doc.sizeBytes)})
              </span>
            </div>
            <Paragraph variant="inherit" size="inherit" weight="inherit" align="inherit" className="mt-1 text-muted">
              Subido por {doc.uploadedByName} ·{" "}
              {doc.updatedAt ? formatLimaDateTime(doc.updatedAt) : ""}
            </Paragraph>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-line bg-surface/60 p-3 text-center font-poppins text-xs text-muted">
            Arrastra un PDF aquí o pulsa «Subir PDF» (máx. 10 MB)
          </div>
        )}

        {doc.hasPendingFile && (
          <div className="space-y-2.5 rounded-lg border border-[#f59e0b]/40 bg-[#f59e0b]/8 p-3 font-poppins text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#fcd34d]">
              <FiUploadCloud aria-hidden="true" className="shrink-0" />
              <span className="truncate">
                Nueva versión: {doc.pendingFileName}
              </span>
              <span className="shrink-0 font-normal text-muted">
                ({formatFileSize(doc.pendingSizeBytes)})
              </span>
            </div>
            <p className="text-ink/80">
              La web sigue mostrando el PDF actual hasta que publiques esta versión.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => onPreview(doc, { pending: true })}
              >
                <FiEye aria-hidden="true" />
                Ver nueva versión
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={async () => {
                  const accepted = await confirm({
                    title: `¿Publicar la nueva versión de «${doc.title}»?`,
                    message: `«${doc.pendingFileName}» sustituirá en la web a «${doc.fileName}». El enlace público sigue siendo el mismo; el PDF anterior se borra del servidor.`,
                    confirmText: "Publicar nueva versión",
                    secondaryText: "Ver nueva versión",
                  });
                  if (accepted === true) onPublish(doc);
                  else if (accepted === "secondary") onPreview(doc, { pending: true });
                }}
              >
                Publicar nueva versión
              </Button>
              <Button
                type="button"
                variant="link"
                size="sm"
                disabled={busy}
                onClick={async () => {
                  const accepted = await confirm({
                    tone: "danger",
                    title: "¿Descartar la nueva versión?",
                    message: `Se borrará «${doc.pendingFileName}». La web seguirá mostrando el PDF actual.`,
                    confirmText: "Descartar nueva versión",
                  });
                  if (accepted) onDiscardPending(doc);
                }}
              >
                Descartar
              </Button>
            </div>
          </div>
        )}

        {localError && (
          <Paragraph role="alert" size="sm" variant="danger" text={localError} />
        )}

        {editing && (
          <form
            onSubmit={submitMeta}
            className="space-y-3 rounded-lg border border-blue-light/30 bg-surface p-3"
          >
            <Field
              label="Título visible en la web"
              value={title}
              maxLength={140}
              disabled={busy}
              onChange={(event) => setTitle(event.target.value)}
            />
            <TextareaField
              label="Descripción breve"
              rows={2}
              value={description}
              maxLength={400}
              disabled={busy}
              onChange={(event) => setDescription(event.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                <FiCheck aria-hidden="true" />
                Guardar textos
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => setEditing(false)}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}

      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <div className="relative">
          <Input
            id={inputId}
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(event) => {
              acceptPdf(event.target.files?.[0]);
              event.target.value = "";
            }}
            className="peer sr-only"
          />
          <Label
            htmlFor={inputId}
            variant="light"
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-blue-light/25 bg-blue px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1d4ed8] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-disabled:opacity-60"
          >
            <FiUploadCloud aria-hidden="true" />
            {doc.published
              ? doc.hasPendingFile
                ? "Cambiar nueva versión"
                : "Subir nueva versión"
              : doc.hasFile
                ? "Reemplazar PDF"
                : "Subir PDF"}
          </Label>
        </div>

        {doc.hasFile && (
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => onPreview(doc)}
            >
              <FiEye aria-hidden="true" />
              Ver PDF
            </Button>

            {!editing && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={startEdit}
              >
                <FiEdit2 aria-hidden="true" />
                Textos
              </Button>
            )}

            {doc.published ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={async () => {
                  const accepted = await confirm({
                    tone: "danger",
                    title: `¿Retirar «${doc.title}» de la web?`,
                    message: doc.hasPendingFile
                      ? "El enlace público dejará de funcionar hasta que vuelvas a publicarlo. La nueva versión pendiente pasa a ser el borrador y el PDF actual se borra."
                      : "El enlace público dejará de funcionar hasta que vuelvas a publicarlo. El archivo se conserva como borrador.",
                    confirmText: "Retirar de la web",
                  });
                  if (accepted) onUnpublish(doc);
                }}
              >
                <FiEyeOff aria-hidden="true" />
                Retirar
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={busy}
                  onClick={() => onPublish(doc)}
                >
                  Publicar
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  aria-label={`Eliminar borrador de ${doc.title}`}
                  disabled={busy}
                  onClick={async () => {
                    const accepted = await confirm({
                      tone: "danger",
                      title: `¿Eliminar el borrador de «${doc.title}»?`,
                      message:
                        "El PDF en borrador se borrará del servidor. No afecta a la web porque aún no está publicado.",
                      confirmText: "Eliminar borrador",
                    });
                    if (accepted) await onDelete(doc);
                  }}
                >
                  <FiTrash2 aria-hidden="true" />
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </li>
  );
}
