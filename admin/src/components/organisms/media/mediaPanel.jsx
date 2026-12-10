import { FiRefreshCw } from "react-icons/fi";
import { useMediaManager } from "../../../hooks/useMediaManager";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";
import { LocalImageInput } from "../../molecules/media/localImageInput";
import { MediaAssetCard } from "../../molecules/media/mediaAssetCard";
import { Pagination } from "../../molecules/pagination";
import { StatusBanner } from "../../molecules/statusBanner";

export function MediaPanel() {
  const media = useMediaManager();
  const { data, loading, busyId, error, notice } = media;
  const busy = Boolean(busyId);

  return (
    <div className="mt-6 grid grid-cols-1 gap-6">
      <section
        aria-labelledby="media-upload-title"
        className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-card p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center"
      >
        <div className="space-y-1.5">
          <Title id="media-upload-title" level="h4" text="Subir una imagen" />
          <Paragraph
            size="sm"
            text="Queda en la Biblioteca para usarla en eventos, convocatorias, carreras y contenido. Si no se usa en 7 días, se borra sola."
          />
        </div>
        <LocalImageInput
          file={null}
          disabled={busy}
          onSelect={media.upload}
          onError={media.setError}
        />
      </section>

      {error && <StatusBanner role="alert" variant="danger" text={error} />}
      {notice && <StatusBanner variant="success" text={notice} />}

      <section aria-labelledby="media-library-title" className="grid grid-cols-1 gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Title id="media-library-title" level="h4" text="Biblioteca" />
            <Paragraph
              size="sm"
              text={
                data
                  ? `${data.total} ${data.total === 1 ? "imagen" : "imágenes"} · las más recientes primero`
                  : "Imágenes guardadas en el servidor"
              }
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={busy || loading}
            onClick={media.reload}
          >
            <FiRefreshCw aria-hidden="true" />
            Actualizar
          </Button>
        </div>

        {loading && !data && (
          <Paragraph role="status" size="sm" text="Cargando biblioteca de imágenes…" />
        )}

        {data && !data.items.length && (
          <Paragraph
            size="sm"
            className="rounded-xl border border-dashed border-line px-4 py-10 text-center"
            text="Todavía no hay imágenes en el servidor. Sube la primera desde el recuadro de arriba."
          />
        )}

        {data && data.items.length > 0 && (
          <div
            aria-busy={loading}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {data.items.map((item) => (
              <MediaAssetCard
                key={item.id + (item.replacedAt || "")}
                item={item}
                busy={busyId === item.id}
                disabled={busy && busyId !== item.id}
                onReplace={media.replace}
                onRemove={media.remove}
                onError={media.setError}
              />
            ))}
          </div>
        )}

        {data && data.total > 0 && (
          <Pagination
            page={media.page}
            totalPages={data.totalPages}
            totalItems={data.total}
            pageSize={data.pageSize}
            disabled={busy || loading}
            onPageChange={media.changePage}
            itemLabel="imágenes"
            ariaLabel="Paginación de la biblioteca de medios"
          />
        )}
      </section>
    </div>
  );
}
