import { AccountingCurriculumYear } from "@/components/molecules/careers/accounting/accountingCurriculumYear";
import { CareerSectionHeading } from "@/components/molecules/careers/shared/careerSectionHeading";
import { usePublishedCareer } from "@/context/siteContent/siteContentContext";
import { accountingCurriculumYears } from "@/data/careers/accounting/curriculum";
import { buildAccountingCurriculumYears } from "@/helpers/siteContentStage3";

function AccountingCurriculum() {
  const published = usePublishedCareer("accounting");
  const years = buildAccountingCurriculumYears(
    accountingCurriculumYears,
    published,
  );
  const totalCycles = years.reduce((sum, y) => sum + y.cycles.length, 0);
  const durationLabel = published?.duration || "3 años";

  return (
    <section
      id="malla-contabilidad"
      aria-labelledby="accounting-curriculum"
      className="scroll-mt-28 bg-neutral-light px-5 py-16 sm:px-8 lg:px-12 lg:py-22"
    >
      <div className="mx-auto max-w-7xl">
        <CareerSectionHeading
          id="accounting-curriculum"
          eyebrow="Tu recorrido académico"
          title="Malla curricular"
          description={`${durationLabel} | ${totalCycles} ciclos. Explora las asignaturas de cada etapa.`}
          descriptionClassName="mt-4"
        />
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-3">
          {years.map((year) => (
            <AccountingCurriculumYear
              key={year.number}
              year={year}
              expanded={false}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export { AccountingCurriculum };
