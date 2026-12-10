import { Image } from "@ipc/image";
import { useImagePreview } from "../../../hooks/useImagePreview";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";

function PairGrid({ title, items }) {
  if (!items?.length) return null;
  return (
    <section className="space-y-3">
      <Title level="h5" text={title} />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((item, index) => (
          <li
            key={index + item.title}
            className="rounded-lg border border-line bg-soft/60 p-4"
          >
            <span className="block font-poppins text-sm font-semibold text-ink">
              {item.title}
            </span>
            <Paragraph size="sm" className="mt-1" text={item.description} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// Página de la carrera con el formato del sitio público, para revisar antes de publicar.
export function CareerPreview({ data }) {
  const cover = useImagePreview({ file: null, url: data.coverImageUrl || "" });
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-xl bg-blue-deep text-white">
        {cover.src && (
          <Image
            src={cover.src}
            alt=""
            className="absolute inset-0 h-full w-full opacity-35"
            imageClassName="h-full w-full object-cover"
          />
        )}
        <div className="relative space-y-3 bg-linear-to-r from-blue-deep via-blue-deep/85 to-transparent p-6 sm:p-8">
          <span className="block font-poppins text-xs font-bold tracking-wider text-orange uppercase">
            {data.degreeTitle}
          </span>
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="font-hani text-2xl font-bold sm:text-3xl"
          >
            {data.title}
          </Paragraph>
          <Paragraph
            variant="inherit"
            size="sm"
            className="max-w-2xl text-white/85"
            text={data.shortSummary}
          />
          <div className="flex flex-wrap gap-2 font-poppins text-xs">
            {[data.duration, data.modality].filter(Boolean).map((text) => (
              <span
                key={text}
                className="rounded-md border border-white/25 bg-white/10 px-2.5 py-1"
              >
                {text}
              </span>
            ))}
          </div>
        </div>
      </div>

      <PairGrid title="Puntos destacados" items={data.highlights} />
      <PairGrid title="Áreas de aprendizaje" items={data.learningAreas} />

      {data.workplaces?.length > 0 && (
        <section className="space-y-3">
          <Title level="h5" text="Campo laboral" />
          <ul className="flex flex-wrap gap-2">
            {data.workplaces.map((place, index) => (
              <li
                key={index + place}
                className="rounded-md border border-blue-light/25 bg-blue/12 px-3 py-1.5 font-poppins text-xs font-semibold text-blue-light"
              >
                {place}
              </li>
            ))}
          </ul>
        </section>
      )}

      <PairGrid title="Beneficios" items={data.benefits} />

      {data.curriculumCycles?.length > 0 && (
        <section className="space-y-3">
          <Title level="h5" text="Plan de estudios" />
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.curriculumCycles.map((cycle, index) => (
              <li
                key={index + cycle.title}
                className="rounded-lg border border-line bg-soft/60 p-4"
              >
                <span className="block font-poppins text-xs font-bold tracking-wider text-orange uppercase">
                  {cycle.title}
                </span>
                <ul className="mt-2 list-disc space-y-0.5 pl-4 font-poppins text-xs text-muted">
                  {cycle.courses
                    .filter((course) => course.trim())
                    .map((course, courseIndex) => (
                      <li key={courseIndex + course}>{course}</li>
                    ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
