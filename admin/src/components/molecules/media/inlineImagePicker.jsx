import { useState } from "react";
import { FiImage, FiX } from "react-icons/fi";
import { Image } from "@ipc/image";
import { useImagePreview } from "../../../hooks/useImagePreview";
import { uploadImage } from "../../../services/images";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Field } from "../field";
import { LocalImageInput } from "./localImageInput";
import { MediaLibraryBrowser } from "./mediaLibraryBrowser";
import { MediaSourceTabs } from "./mediaSourceTabs";

export function InlineImagePicker({
  label = "Fotografía",
  value = "",
  alt = "",
  disabled = false,
  errorMessage = "",
  // Foto que se muestra si no se elige ninguna (p. ej. la foto base del sitio).
  fallbackSrc = "",
  fallbackLabel = "",
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(
    value && !value.startsWith("/api/v1/media/") ? "link" : "file",
  );
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");
  const preview = useImagePreview({ file: null, url: value });
  const previewSrc = preview.src || (!value ? fallbackSrc : "");

  async function handleFileSelect(file) {
    setUploading(true);
    setLocalError("");
    try {
      const { imageUrl } = await uploadImage(file);
      onChange(imageUrl);
      setOpen(false);
    } catch (err) {
      setLocalError(err.message || "No se pudo subir la imagen al servidor.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface/60 p-2.5">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-blue-dark">
          {previewSrc ? (
            <Image
              src={previewSrc}
              alt={alt || label}
              className="h-full w-full"
              imageClassName="object-cover object-top"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-white/60">
              <FiImage aria-hidden="true" className="h-5 w-5" />
            </div>
          )}
        </div>

        <div className="min-w-40 flex-1">
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="font-poppins text-xs font-semibold text-ink"
          >
            {label}
          </Paragraph>
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="truncate font-poppins text-[11px] text-muted"
          >
            {uploading
              ? "Subiendo imagen optimizada…"
              : value?.startsWith("/api/v1/media/")
                ? "Guardada en el servidor (Biblioteca IPC)"
                : value
                  ? value
                  : fallbackSrc
                    ? fallbackLabel || "Foto base del sitio"
                    : "Sin fotografía (se mostrará respaldo institucional)"}
          </Paragraph>
        </div>

        <div className="flex flex-wrap gap-1.5 max-sm:w-full max-sm:[&>button:first-child]:flex-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || uploading}
            onClick={() => {
              setLocalError("");
              setOpen((prev) => !prev);
            }}
          >
            {open ? "Cerrar selector" : value ? "Cambiar foto" : "Elegir foto"}
          </Button>
          {value && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              aria-label={
                fallbackSrc ? `Volver a la foto base en ${label}` : `Quitar ${label}`
              }
              disabled={disabled || uploading}
              onClick={() => {
                setLocalError("");
                onChange("");
              }}
            >
              <FiX aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {open && (
        <div className="space-y-3 rounded-xl border border-blue-light/30 bg-card p-3">
          <MediaSourceTabs
            mode={mode}
            disabled={disabled || uploading}
            onChange={(next) => {
              setLocalError("");
              setMode(next);
            }}
          />

          {mode === "file" && (
            <LocalImageInput
              file={null}
              saved={Boolean(value?.startsWith("/api/v1/media/"))}
              savedLabel="Imagen actual guardada en el servidor"
              disabled={disabled || uploading}
              onSelect={handleFileSelect}
              onError={setLocalError}
            />
          )}

          {mode === "library" && (
            <MediaLibraryBrowser
              selectedUrl={value}
              disabled={disabled || uploading}
              onSelect={(selectedUrl) => {
                setLocalError("");
                onChange(selectedUrl);
                setOpen(false);
              }}
            />
          )}

          {mode === "link" && (
            <Field
              label="Enlace directo HTTPS"
              type="url"
              value={value.startsWith("/api/v1/media/") ? "" : value}
              disabled={disabled || uploading}
              placeholder="https://sitio.com/foto.webp"
              onChange={(event) => {
                setLocalError("");
                onChange(event.target.value);
              }}
            />
          )}
        </div>
      )}

      {(localError || errorMessage) && (
        <Paragraph
          role="alert"
          size="sm"
          variant="danger"
          text={localError || errorMessage}
        />
      )}
    </div>
  );
}
