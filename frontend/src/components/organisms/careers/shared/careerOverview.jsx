import { AccountingDetails } from "@/components/molecules/careers/accounting/accountingDetails";
import { AccountingCapabilities } from "@/components/molecules/careers/accounting/accountingCapabilities";
import { CareerSectionHeading } from "@/components/molecules/careers/shared/careerSectionHeading";
import { careerFacts } from "@/helpers/siteContentStage3";

// Datos publicados desde /admin/carreras: resumen, duración, modalidad,
// título obtenido y destacados. Sin carrera publicada no se muestra nada.
function CareerOverview({
  id,
  career,
  eyebrow = "Conoce la carrera",
  title,
  showSummary = true,
  showHighlights = true,
  className = "bg-neutral-white",
}) {
  if (!career) return null;
  const facts = careerFacts(career);
  const highlights =
    showHighlights && Array.isArray(career.highlights)
      ? career.highlights.map((item, index) => ({
          id: `${id}-highlight-${index + 1}`,
          title: item.title,
          description: item.description,
        }))
      : [];
  if (!facts.length && !highlights.length && !(showSummary && career.shortSummary)) {
    return null;
  }

  return (
    <section
      aria-labelledby={id}
      className={`px-5 py-16 sm:px-8 lg:px-12 lg:py-22 ${className}`}
    >
      <div
        className={`mx-auto grid max-w-7xl items-start gap-10 lg:gap-16 ${highlights.length ? "lg:grid-cols-2" : ""}`}
      >
        <div>
          <CareerSectionHeading
            id={id}
            eyebrow={eyebrow}
            title={title || career.title}
            description={showSummary ? career.shortSummary : undefined}
            descriptionClassName="mt-5 text-neutral-black/80"
          />
          {facts.length > 0 && <AccountingDetails items={facts} />}
        </div>
        {highlights.length > 0 && <AccountingCapabilities items={highlights} />}
      </div>
    </section>
  );
}

export { CareerOverview };
