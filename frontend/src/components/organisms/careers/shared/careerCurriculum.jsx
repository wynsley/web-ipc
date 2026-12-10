import { AccountingCurriculumYear } from "@/components/molecules/careers/accounting/accountingCurriculumYear";
import { CareerSectionHeading } from "@/components/molecules/careers/shared/careerSectionHeading";
import { buildCurriculumYears } from "@/helpers/siteContentStage3";

const COLUMNS = { 1: "", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3" };

// Malla curricular publicada; solo aparece si la carrera tiene ciclos.
function CareerCurriculum({ id, career, className = "bg-neutral-light" }) {
  const years = buildCurriculumYears(career);
  if (!years.length) return null;
  const totalCycles = years.reduce((sum, year) => sum + year.cycles.length, 0);
  const summary = [career.duration, `${totalCycles} ciclos`]
    .filter(Boolean)
    .join(" | ");

  return (
    <section
      id={`malla-${id}`}
      aria-labelledby={`${id}-curriculum`}
      className={`scroll-mt-28 px-5 py-16 sm:px-8 lg:px-12 lg:py-22 ${className}`}
    >
      <div className="mx-auto max-w-7xl">
        <CareerSectionHeading
          id={`${id}-curriculum`}
          eyebrow="Tu recorrido académico"
          title="Malla curricular"
          description={`${summary}. Explora las asignaturas de cada etapa.`}
          descriptionClassName="mt-4"
        />
        <div
          className={`mt-10 grid items-start gap-8 ${COLUMNS[Math.min(years.length, 3)]}`}
        >
          {years.map((year) => (
            <AccountingCurriculumYear
              key={year.number}
              year={year}
              expanded={false}
              idPrefix={id}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export { CareerCurriculum };
