// Dónde se ve cada bloque de Contenido en el sitio público: página, sección y ruta.
const HOME = { page: "Inicio", path: "/" };
const ADMISSIONS = { page: "Admisión", path: "/admissions" };
const ABOUT = { page: "Nosotros", path: "/about-us" };
const ALUMNI = { page: "Egresados", path: "/alumni" };
const STUDENT_LIFE = { page: "Vida estudiantil", path: "/student-life" };

export const CONTENT_LOCATIONS = {
  "site.contact": [
    { page: "Todo el sitio", section: "Encabezado, pie de página y botones flotantes", path: "/" },
  ],
  "home.hero": [{ ...HOME, section: "Portada principal (carrusel)" }],
  "home.stats": [
    { ...HOME, section: "Presentación con cifras" },
    { ...STUDENT_LIFE, section: "Portada (cifras)" },
  ],
  "home.agreements": [{ ...HOME, section: "Convenios" }],
  "admissions.fees": [
    { ...ADMISSIONS, section: "Portada (costos)" },
    { ...HOME, section: "Bloque de Admisión" },
  ],
  "admissions.process": [{ ...ADMISSIONS, section: "Requisitos y pasos del proceso" }],
  "about.identity": [{ ...ABOUT, section: "Misión, visión y valores" }],
  "about.timeline": [{ ...ABOUT, section: "Nuestro inicio (historia)" }],
  "about.team": [{ ...ABOUT, section: "Nuestro equipo" }],
  "alumni.stats": [{ ...ALUMNI, section: "Indicadores" }],
  "alumni.graduates": [{ ...ALUMNI, section: "Egresados destacados" }],
  "studentLife.wellbeing": [{ ...STUDENT_LIFE, section: "Bienestar y acompañamiento" }],
  "studentLife.activities": [{ ...STUDENT_LIFE, section: "Actividades (carrusel)" }],
  "studentLife.infrastructure": [{ ...STUDENT_LIFE, section: "Infraestructura (mosaico)" }],
  "privacy.policy": [{ page: "Política de privacidad", section: "Página completa", path: "/privacy" }],
};

export function contentLocations(key, fallbackPages = []) {
  return (
    CONTENT_LOCATIONS[key] ??
    fallbackPages.map((page) => ({ page, section: "", path: "" }))
  );
}

// El sitio público vive en otra app: VITE_PUBLIC_SITE_URL o, por defecto, el mismo dominio.
export function publicSiteHref(path, base) {
  if (!path) return "";
  const origin = (base || "").replace(/\/+$/, "");
  return origin + path;
}

// En desarrollo el panel corre en :5174 y el sitio en :5173; en producción comparten dominio.
export function defaultPublicSiteUrl(location) {
  if (location.port === "5174") return `${location.protocol}//${location.hostname}:5173`;
  return location.origin;
}
