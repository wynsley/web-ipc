import { useId, useLayoutEffect, useRef, useState } from "react";
import { Paragraph } from "@/components/atoms/paragraph";

// Clases completas para que Tailwind las detecte al compilar.
const CLAMP = {
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
};

// Desvanece las últimas líneas sin depender del color de fondo.
const FADE_MASK = "linear-gradient(to bottom, #000 55%, transparent)";

const LINK =
  "mt-1 cursor-pointer font-poppins text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange";

// Texto recortado a unas líneas con desvanecido y un botón «Ver más».
// Sin onMore, el botón despliega el texto en el mismo lugar; con onMore,
// delega la acción (por ejemplo, abrir el detalle del evento).
function ExpandableText({
  text,
  lines = 4,
  onMore,
  moreLabel = "Ver más",
  lessLabel = "Ver menos",
  buttonClassName = "text-blue",
  ...paragraphProps
}) {
  const id = useId();
  const ref = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || expanded) return;
    const measure = () =>
      setOverflowing(node.scrollHeight - node.clientHeight > 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text, lines, expanded]);

  if (!text) return null;

  const clamped = !expanded;
  const fade = clamped && overflowing;

  return (
    <div>
      <Paragraph
        {...paragraphProps}
        id={id}
        ref={ref}
        text={text}
        className={`${paragraphProps.className ?? ""} break-words ${
          clamped ? (CLAMP[lines] ?? CLAMP[4]) : ""
        }`}
        style={
          fade
            ? { maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }
            : undefined
        }
      />
      {(overflowing || expanded) && (
        <button
          type="button"
          aria-expanded={onMore ? undefined : expanded}
          aria-controls={onMore ? undefined : id}
          onClick={(e) => {
            e.stopPropagation();
            if (onMore) onMore();
            else setExpanded((value) => !value);
          }}
          className={`${LINK} ${buttonClassName}`}
        >
          {expanded ? lessLabel : moreLabel}
        </button>
      )}
    </div>
  );
}

export { ExpandableText };
