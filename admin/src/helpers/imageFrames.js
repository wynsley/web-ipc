// Formas reales en que la web pública muestra cada foto (ancho / alto) y la
// medida recomendada para que no se vea borrosa. El encuadre ({ x, y, zoom })
// es un punto de enfoque: la web recorta alrededor de él en cualquier pantalla.

export const DEFAULT_CROP = { x: 50, y: 50, zoom: 1 };

export const IMAGE_FRAMES = {
  event: {
    recommended: { width: 1600, height: 900 },
    frames: [
      { id: "card", label: "Tarjeta y galería", ratio: 16 / 9 },
      { id: "featured", label: "Destacados", ratio: 3 / 4 },
    ],
  },
  hero: {
    recommended: { width: 1920, height: 960 },
    hint: "La mitad izquierda queda bajo el título: deja lo importante a la derecha.",
    frames: [
      { id: "desktop", label: "Escritorio", ratio: 2.1, shade: "left" },
      { id: "mobile", label: "Celular", ratio: 1.45, shade: "left" },
    ],
  },
  activity: {
    recommended: { width: 1200, height: 1500 },
    frames: [{ id: "card", label: "Tarjeta del carrusel", ratio: 4 / 5 }],
  },
  infrastructure: {
    recommended: { width: 1600, height: 1200 },
    frames: [
      { id: "wide", label: "Mosaico horizontal", ratio: 4 / 3 },
      { id: "tall", label: "Mosaico vertical", ratio: 3 / 4 },
      { id: "mobile", label: "Celular", ratio: 1 },
    ],
  },
  team: {
    recommended: { width: 1000, height: 600 },
    frames: [{ id: "card", label: "Tarjeta del equipo", ratio: 16 / 10 }],
  },
  graduate: {
    recommended: { width: 1200, height: 800 },
    frames: [{ id: "card", label: "Tarjeta de egresado", ratio: 3 / 2 }],
  },
  careerCover: {
    recommended: { width: 1920, height: 1080 },
    hint: "Se muestra con un velo azul y el texto encima: evita fotos con letras.",
    frames: [
      { id: "desktop", label: "Portada en escritorio", ratio: 2.4, shade: "full" },
      { id: "mobile", label: "Portada en celular", ratio: 0.75, shade: "full" },
    ],
  },
};

// Menos del 75 % de la medida recomendada en ambos lados se nota borroso.
export function isLowResolution(size, recommended) {
  if (!size || !recommended) return false;
  const short = (natural, target) => natural < target * 0.75;
  const landscape = recommended.width >= recommended.height;
  return landscape
    ? short(size.width, recommended.width)
    : short(size.height, recommended.height);
}

export const sameCrop = (a, b) =>
  (a?.x ?? 50) === (b?.x ?? 50) &&
  (a?.y ?? 50) === (b?.y ?? 50) &&
  (a?.zoom ?? 1) === (b?.zoom ?? 1);
