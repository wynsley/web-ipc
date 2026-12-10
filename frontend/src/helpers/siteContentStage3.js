// Mensaje para el visitante cuando un documento aún no se publicó.
export function documentUnavailableMessage(item) {
  return (
    item?.unavailableMessage ||
    `«${item?.title || "Este documento"}» aún no está disponible. Vuelve a consultarlo pronto.`
  );
}

export function applyPublishedDocuments(baseDocs, slotKeys, publishedDocs) {
  return baseDocs.map((doc, index) => {
    const slotKey = slotKeys[index];
    const official = slotKey ? publishedDocs?.[slotKey] : null;
    // Sin PDF oficial publicado no se abre un archivo de referencia.
    if (!official) return { ...doc, pdfUrl: null, fileName: null, isReference: false };
    return {
      ...doc,
      title: official.title || doc.title,
      description: official.description || doc.description,
      pdfUrl: official.fileUrl,
      fileName: official.fileName,
      isReference: false,
    };
  });
}

const TITULATION_SLOTS = [
  "alumni.requirements",
  "alumni.processes",
  "alumni.schedule",
];

export function applyPublishedTitulation(baseSteps, publishedDocs) {
  return baseSteps.map((step, index) => {
    const official = publishedDocs?.[TITULATION_SLOTS[index]];
    if (!official) return { ...step, pdfUrl: null };
    return {
      ...step,
      title: official.title || step.title,
      description: official.description || step.description,
      pdfUrl: official.fileUrl,
    };
  });
}

export function mergeCareerLearning(baseTopics, publishedCareer) {
  const areas = publishedCareer?.learningAreas;
  if (!Array.isArray(areas) || !areas.length) return baseTopics;
  return areas.map((area, index) => {
    const base = baseTopics[index % baseTopics.length] ?? {};
    return {
      ...base,
      number: String(index + 1).padStart(2, "0"),
      title: area.title,
      description: area.description,
    };
  });
}

export function mergeCareerWorkplaces(baseWorkplaces, publishedCareer) {
  const places = publishedCareer?.workplaces;
  if (!Array.isArray(places) || !places.length) return baseWorkplaces;
  return places.map((title, index) => {
    const base = baseWorkplaces[index % baseWorkplaces.length] ?? {};
    return {
      ...base,
      title,
    };
  });
}

export function mergeCareerBenefits(baseBenefits, publishedCareer) {
  const items = publishedCareer?.benefits;
  if (!Array.isArray(items) || !items.length) return baseBenefits;
  return items.map((item) => ({
    title: item.title,
    description: item.description,
  }));
}

export function buildAccountingCurriculumYears(baseYears, publishedCareer) {
  const cycles = publishedCareer?.curriculumCycles;
  if (!Array.isArray(cycles) || !cycles.length) return baseYears;
  const normalized = cycles.map((cycle) => ({
    title: cycle.title,
    items: Array.isArray(cycle.courses) ? cycle.courses : [],
  }));
  const yearNames = ["Primer año", "Segundo año", "Tercer año", "Cuarto año"];
  const years = [];
  for (let i = 0; i < normalized.length; i += 2) {
    const yearIndex = Math.floor(i / 2);
    years.push({
      title: yearNames[yearIndex] || `Año ${yearIndex + 1}`,
      number: yearIndex + 1,
      cycles: normalized.slice(i, i + 2),
    });
  }
  return years;
}

// Curriculum years built only from published cycles (empty when none).
export function buildCurriculumYears(publishedCareer) {
  return buildAccountingCurriculumYears([], publishedCareer);
}

// Duración, modalidad y título publicados, omitiendo los vacíos.
export function careerFacts(publishedCareer) {
  if (!publishedCareer) return [];
  return [
    { key: "duration", label: "Duración", value: publishedCareer.duration },
    { key: "modality", label: "Modalidad", value: publishedCareer.modality },
    { key: "degree", label: "Título obtenido", value: publishedCareer.degreeTitle },
  ].filter(({ value }) => typeof value === "string" && value.trim());
}

export function careerSlugFromHref(href) {
  return String(href || "").replace(/^\/career\//, "");
}

// Home catalog cards: published title and cover override the static ones.
export function mergeCareerCards(baseCareers, publishedCareers) {
  return baseCareers.map((career) => {
    const published = publishedCareers?.[careerSlugFromHref(career.href)];
    if (!published) return career;
    return {
      ...career,
      title: published.title || career.title,
      img: published.coverImageUrl || career.img,
    };
  });
}
