import { FiEdit3 } from "react-icons/fi";
import { contentStatusMeta } from "../../../helpers/contentMeta";
import { formatLimaDateTime } from "../../../helpers/eventDates";
import { Badge } from "../../atoms/badge";
import { Button } from "../../atoms/button";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";

export function ContentBlockCard({ block, disabled, onOpen }) {
  const status = contentStatusMeta(block);

  return (
    <li className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-card p-4 sm:p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-colors hover:border-blue-light/40">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="institutional" text={block.sectionLabel} />
          <Badge variant={status.variant} text={status.label} />
        </div>

        <div>
          <Title level="h4" text={block.title} />
          <Paragraph size="sm" text={block.description} className="mt-1" />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {block.pages.map((page) => (
            <span
              key={page}
              className="rounded-md border border-line bg-soft px-2 py-0.5 font-poppins text-xs text-muted"
            >
              {page}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <div className="font-poppins text-xs text-muted">
          {block.publishedAt ? (
            <span>
              Publicado: {formatLimaDateTime(block.publishedAt)}
              {block.publishedByName ? ` · ${block.publishedByName}` : ""}
            </span>
          ) : block.updatedAt ? (
            <span>
              Borrador: {formatLimaDateTime(block.updatedAt)}
              {block.updatedByName ? ` · ${block.updatedByName}` : ""}
            </span>
          ) : (
            <span>Aún sin editar en el panel</span>
          )}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled}
          onClick={() => onOpen(block.key)}
        >
          <FiEdit3 aria-hidden="true" />
          Gestionar
        </Button>
      </div>
    </li>
  );
}
