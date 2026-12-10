import { Title } from "@/components/atoms/titles";
import { Paragraph } from "@/components/atoms/paragraph";

// Destacados publicados: lista ligera con acento naranja, sin tarjetas.
function CareerHighlightList({ items, className = "" }) {
  if (!items?.length) return null;
  return (
    <ul className={`grid gap-x-10 gap-y-8 sm:grid-cols-2 ${className}`}>
      {items.map(({ title, description }) => (
        <li key={title} className="min-w-0">
          <span
            aria-hidden="true"
            className="mb-4 block h-1 w-10 rounded-full bg-orange"
          />
          <Title
            level="h3"
            size="compact"
            weight="bold"
            variant="institutional"
            className="font-hani text-balance"
            text={title}
          />
          <Paragraph
            size="compact"
            className="mt-2 font-poppins leading-relaxed text-neutral-black/75"
            text={description}
          />
        </li>
      ))}
    </ul>
  );
}

export { CareerHighlightList };
