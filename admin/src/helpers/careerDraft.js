const filled = (value) => typeof value === "string" && value.trim() !== "";

// Quita las filas vacías que deja el editor (un curso o ámbito recién
// añadido con Enter y sin escribir) antes de guardar o publicar.
export function cleanCareerDraft(draft) {
  if (!draft) return draft;
  return {
    ...draft,
    workplaces: Array.isArray(draft.workplaces)
      ? draft.workplaces.filter(filled)
      : draft.workplaces,
    curriculumCycles: Array.isArray(draft.curriculumCycles)
      ? draft.curriculumCycles.map((cycle) => ({
          ...cycle,
          courses: Array.isArray(cycle.courses)
            ? cycle.courses.filter(filled)
            : cycle.courses,
        }))
      : draft.curriculumCycles,
  };
}
