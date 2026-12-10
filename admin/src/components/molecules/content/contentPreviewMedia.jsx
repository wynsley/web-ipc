import { Image } from "@ipc/image";
import { MEDIA_PRESETS } from "@ipc/media-presets";
import { useImagePreview } from "../../../hooks/useImagePreview";
import { Badge } from "../../atoms/badge";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";

// Foto de Biblioteca (carga privada), enlace https o foto base del sitio.
function PreviewPhoto({ item, className = "" }) {
  const preview = useImagePreview({ file: null, url: item.imageUrl || "" });
  const src = preview.src || (!item.imageUrl ? MEDIA_PRESETS[item.preset] || "" : "");
  return (
    <Image
      src={src}
      alt={item.alt || ""}
      className={`h-full w-full ${className}`}
      imageClassName="object-cover"
    />
  );
}

function HeroPreview({ data }) {
  const [first, ...rest] = data.slides;
  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-blue-dark">
        {first && <PreviewPhoto item={first} className="absolute inset-0" />}
        <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 via-45% to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center gap-1 px-5 sm:px-8">
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="font-hani text-sm font-bold text-blue-light sm:text-xl"
          >
            {data.eyebrow}
          </Paragraph>
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="max-w-[60%] font-poppins text-lg leading-tight font-bold text-white sm:text-3xl"
          >
            {data.title}
          </Paragraph>
        </div>
      </div>
      {rest.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {rest.map((slide, index) => (
            <li
              key={index}
              className="relative aspect-video overflow-hidden rounded-md border border-line"
            >
              <PreviewPhoto item={slide} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ActivitiesPreview({ data }) {
  return (
    <div className="space-y-3">
      <Title level="h5" text={data.title} />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item, index) => (
          <li
            key={index}
            className="overflow-hidden rounded-lg border border-line bg-soft/60"
          >
            <div className="aspect-4/3">
              <PreviewPhoto item={item} />
            </div>
            <div className="space-y-1 p-3">
              <Title level="h5" text={item.title} />
              <Paragraph size="sm" className="line-clamp-3 text-xs" text={item.description} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function InfrastructurePreview({ data }) {
  const categories = [...new Set(data.items.map((item) => item.category).filter(Boolean))];
  return (
    <div className="space-y-3">
      <Title level="h5" text={data.title} />
      <Paragraph size="sm" className="text-ink" text={data.intro} />
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {data.items.map((item, index) => (
          <li
            key={index}
            className={`relative overflow-hidden rounded-md border border-line ${
              index === 0 ? "col-span-2 row-span-2 aspect-auto min-h-40" : "aspect-square"
            }`}
          >
            <PreviewPhoto item={item} className="absolute inset-0" />
            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-2 pt-6 pb-1.5 font-poppins text-[11px] font-semibold text-white">
              {item.title}
            </span>
            {index >= 7 && (
              <Badge
                variant="neutral"
                text="Solo en el visor"
                className="absolute top-1.5 left-1.5 px-1.5 py-0 text-[10px]"
              />
            )}
          </li>
        ))}
      </ul>
      {categories.length > 0 && (
        <Paragraph size="sm" className="text-xs" text={categories.join(" · ")} />
      )}
    </div>
  );
}

export function ContentPreviewMedia({ blockKey, data }) {
  if (blockKey === "home.hero") return <HeroPreview data={data} />;
  if (blockKey === "studentLife.activities") return <ActivitiesPreview data={data} />;
  if (blockKey === "studentLife.infrastructure")
    return <InfrastructurePreview data={data} />;
  return null;
}
