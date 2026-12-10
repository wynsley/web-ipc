import { FiChevronRight } from "react-icons/fi";
import { Link } from "../atoms/links";

// items: [{ label, to? }]. El último es la página actual.
export function Breadcrumbs({ items, className = "" }) {
  return (
    <nav aria-label="Ruta de navegación" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-poppins text-sm">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${index}-${item.label}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 && (
                <FiChevronRight aria-hidden="true" className="shrink-0 text-muted" />
              )}
              {last || !item.to ? (
                <span
                  aria-current={last ? "page" : undefined}
                  className="truncate font-semibold text-ink"
                >
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="min-h-10 truncate">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
