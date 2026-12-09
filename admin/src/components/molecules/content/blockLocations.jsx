import { FiExternalLink, FiMapPin } from "react-icons/fi";
import {
  contentLocations,
  defaultPublicSiteUrl,
  publicSiteHref,
} from "../../../helpers/contentLocations";

const SITE_URL =
  import.meta.env.VITE_PUBLIC_SITE_URL || defaultPublicSiteUrl(window.location);

// «Se ve en: Página › Sección», con enlace a la página pública.
export function BlockLocations({ blockKey, pages, compact = false }) {
  const locations = contentLocations(blockKey, pages);
  if (!locations.length) return null;
  return (
    <div className="space-y-1.5">
      <span className="flex items-center gap-1.5 font-poppins text-xs font-semibold text-muted">
        <FiMapPin aria-hidden="true" className="text-blue-light" />
        Se ve en
      </span>
      <ul className="flex flex-wrap gap-1.5">
        {locations.map((location) => {
          const label = location.section
            ? `${location.page} › ${location.section}`
            : location.page;
          const href = compact ? "" : publicSiteHref(location.path, SITE_URL);
          const className =
            "inline-flex items-center gap-1.5 rounded-md border border-line bg-soft px-2 py-1 font-poppins text-xs text-ink";
          return (
            <li key={label}>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Abrir la página pública en otra pestaña"
                  className={`${className} transition-colors hover:border-blue-light/50 hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus`}
                >
                  {label}
                  <FiExternalLink aria-hidden="true" className="text-blue-light" />
                </a>
              ) : (
                <span className={className}>{label}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
