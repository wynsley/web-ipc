import { Image } from "@ipc/image";
import { useImagePreview } from "../../../hooks/useImagePreview";
import { Button } from "../../atoms/button";
import { Label } from "../../atoms/label";
import { Paragraph } from "../../atoms/paragraph";
import { Field } from "../field";
import { LocalImageInput } from "../media/localImageInput";
import { MediaLibraryBrowser } from "../media/mediaLibraryBrowser";
import { MediaSourceTabs } from "../media/mediaSourceTabs";

const TAB_TO_MODE = { file: "upload", library: "library", link: "url" };
const MODE_TO_TAB = { upload: "file", library: "library", url: "link" };

export function CampaignBannerField({
  mode,
  file,
  url,
  savedUrl,
  alt,
  disabled,
  errorMessage,
  onModeChange,
  onFileSelect,
  onLibrarySelect,
  onUrlChange,
  onAltChange,
  onClear,
  onError,
}) {
  const isLocal = mode === "upload" || mode === "library";
  const preview = useImagePreview({
    file: mode === "upload" ? file : null,
    url: isLocal ? savedUrl : url,
  });

  const hasImage = Boolean(
    mode === "upload"
      ? file || savedUrl
      : mode === "library"
        ? savedUrl
        : url?.trim(),
  );

  return (
    <fieldset className="space-y-3 rounded-xl border border-line bg-surface/55 p-4">
      <div>
        <Label as="legend" text="Afiche o banner diseñado (opcional)" />
        <Paragraph
          size="sm"
          text="Se mostrará completo y sin recortes junto a la información de la convocatoria."
          className="mt-0.5 text-xs"
        />
      </div>

      <MediaSourceTabs
        mode={MODE_TO_TAB[mode] || "file"}
        disabled={disabled}
        onChange={(tab) => onModeChange(TAB_TO_MODE[tab] || "upload")}
      />

      {mode === "upload" && (
        <LocalImageInput
          file={file}
          saved={Boolean(savedUrl)}
          savedLabel="Afiche guardado en el servidor"
          disabled={disabled}
          onSelect={onFileSelect}
          onError={onError}
        />
      )}

      {mode === "library" && (
        <MediaLibraryBrowser
          selectedUrl={savedUrl}
          disabled={disabled}
          onSelect={onLibrarySelect}
        />
      )}

      {mode === "url" && (
        <Field
          label="Enlace del afiche (HTTPS)"
          type="url"
          value={url}
          disabled={disabled}
          placeholder="https://ejemplo.com/afiche-admision.webp"
          errorMessage={errorMessage}
          onChange={(event) => onUrlChange(event.target.value)}
        />
      )}

      {isLocal && errorMessage && (
        <Paragraph size="sm" variant="danger" text={errorMessage} />
      )}

      {hasImage && (
        <div className="space-y-2.5 rounded-lg border border-line bg-card p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-poppins text-xs font-semibold text-muted">
              Vista previa del afiche completo
            </span>
            <Button
              type="button"
              variant="link"
              size="sm"
              text="Quitar afiche"
              disabled={disabled}
              onClick={onClear}
              className="min-h-8 py-0 text-xs"
            />
          </div>

          {preview.loading && (
            <Paragraph
              role="status"
              size="sm"
              text="Cargando vista previa del afiche…"
            />
          )}
          {preview.error && (
            <Paragraph size="sm" variant="danger" text={preview.error} />
          )}
          {!preview.loading && !preview.error && preview.src && (
            <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-line bg-blue-dark/80 p-2">
              <Image
                src={preview.src}
                alt={alt || "Vista previa del afiche de admisión"}
                className="mx-auto aspect-[4/5] max-h-96 w-full rounded-md"
                imageClassName="object-contain"
              />
            </div>
          )}
        </div>
      )}

      <Field
        label="Descripción accesible del afiche (alt)"
        value={alt}
        maxLength={200}
        disabled={disabled}
        placeholder="Ej. Afiche de Admisión 2027-I con fecha de examen y carreras"
        onChange={(event) => onAltChange(event.target.value)}
      />
    </fieldset>
  );
}
