import { Title } from "@/components/atoms/titles";
import { ScrollReveal } from "@/components/layouts/scrollReveal";
import { CareerFacts } from "@/components/molecules/careers/shared/careerFacts";
import { CareerHighlightList } from "@/components/molecules/careers/shared/careerHighlightList";
import { careerFacts } from "@/helpers/siteContentStage3";

// Resumen, datos clave y destacados publicados desde /admin/carreras.
// Sin carrera publicada no se muestra nada.
function CareerOverview({ id, career, title = "Lo esencial de la carrera" }) {
  if (!career) return null;
  const facts = careerFacts(career);
  const highlights = Array.isArray(career.highlights) ? career.highlights : [];
  if (!career.shortSummary && !facts.length && !highlights.length) return null;

  return (
    <section
      aria-labelledby={id}
      className="bg-neutral-white px-6 py-16 sm:px-10 lg:px-16 lg:py-24"
    >
      <ScrollReveal className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Title
            id={id}
            level="h2"
            variant="institutional"
            weight="bold"
            className="font-hani leading-tight text-balance"
            text={title}
          />
          {career.shortSummary && (
            <p className="mt-6 max-w-[60ch] font-poppins text-base leading-relaxed text-pretty text-neutral-black/80 sm:text-lg">
              {career.shortSummary}
            </p>
          )}
        </div>
        <div className="lg:col-span-7">
          <CareerFacts items={facts} />
          <CareerHighlightList
            items={highlights}
            className={facts.length ? "mt-10" : ""}
          />
        </div>
      </ScrollReveal>
    </section>
  );
}

export { CareerOverview };
