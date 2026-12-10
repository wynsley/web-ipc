import { Image } from "@ipc/image";
import { useImagePreview } from "../../../hooks/useImagePreview";
import { Badge } from "../../atoms/badge";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";

function PreviewAvatar({ url, alt }) {
  const preview = useImagePreview({ file: null, url: url || "" });
  return (
    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-blue-dark">
      {preview.src && (
        <Image
          src={preview.src}
          alt={alt || ""}
          className="h-full w-full"
          imageClassName="object-cover object-top"
        />
      )}
    </div>
  );
}

function TimelinePreview({ data }) {
  return (
    <div className="space-y-4">
      <Paragraph size="sm" className="text-ink" text={data.intro} />
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {data.milestones.map((item, index) => (
          <li
            key={index}
            className="rounded-lg border border-line bg-soft/60 p-3.5"
          >
            <Badge
              variant="institutional"
              text={String(index + 1).padStart(2, "0")}
            />
            <Title level="h5" text={item.title} className="mt-2" />
            <Paragraph size="sm" className="mt-1 text-xs" text={item.text} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function TeamPreview({ data }) {
  return (
    <div className="space-y-4">
      <Paragraph size="sm" className="text-ink" text={data.intro} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {data.members.map((member, index) => (
          <div
            key={index}
            className="flex gap-3 rounded-lg border border-line bg-soft/60 p-3.5"
          >
            <PreviewAvatar url={member.photoUrl} alt={member.name} />
            <div className="min-w-0 space-y-1">
              <Title level="h5" text={member.name} />
              <Paragraph
                size="sm"
                className="text-xs text-blue-light"
                text={`${member.position} · ${member.profession}`}
              />
              <Paragraph
                size="sm"
                className="text-xs"
                text={member.description}
              />
              {member.subjects?.length > 0 && (
                <Paragraph
                  size="sm"
                  className="text-[11px] text-muted"
                  text={`Asignaturas: ${member.subjects.join(", ")}`}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AlumniStatsPreview({ data }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {data.items.map((item, index) => (
        <div
          key={index}
          className="rounded-xl border border-line bg-soft/60 p-4 text-center"
        >
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="font-hani text-3xl font-bold text-orange"
          >
            {item.number}
          </Paragraph>
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="mt-1 font-poppins text-xs text-ink"
          >
            {item.label}
          </Paragraph>
        </div>
      ))}
    </div>
  );
}

function GraduatesPreview({ data }) {
  return (
    <div className="space-y-4">
      <Paragraph size="sm" className="text-ink" text={data.intro} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {data.items.map((item, index) => (
          <div
            key={index}
            className="flex gap-3 rounded-lg border border-line bg-soft/60 p-3.5"
          >
            <PreviewAvatar url={item.photoUrl} alt={item.name} />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Title level="h5" text={item.name} />
                <Badge
                  variant="institutional"
                  text={`Promoción ${item.year}`}
                />
              </div>
              <Paragraph
                size="sm"
                className="text-xs"
                text={item.description}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WellbeingPreview({ data }) {
  return (
    <div className="space-y-4">
      <div>
        <Title level="h4" text={data.title} />
        <Paragraph size="sm" className="mt-1 text-ink" text={data.intro} />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item, index) => (
          <div
            key={index}
            className="rounded-lg border border-line bg-soft/60 p-3.5"
          >
            <Title level="h5" text={item.title} />
            <Paragraph
              size="sm"
              className="mt-1 text-xs"
              text={item.description}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function PrivacyPreview({ data }) {
  return (
    <div className="space-y-4">
      <Title level="h4" text={data.title} />
      {(data.noticeTitle || data.noticeBody) && (
        <div className="rounded-lg border-l-4 border-blue-light bg-blue/10 p-3.5">
          {data.noticeTitle && <Title level="h5" text={data.noticeTitle} />}
          {data.noticeBody && (
            <Paragraph
              size="sm"
              className="mt-1 text-xs"
              text={data.noticeBody}
            />
          )}
        </div>
      )}
      <div className="space-y-3">
        {data.sections.map((section, index) => (
          <div
            key={index}
            className="rounded-lg border border-line bg-soft/60 p-3.5"
          >
            <Title level="h5" text={section.title} />
            <Paragraph size="sm" className="mt-1 text-xs" text={section.text} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContentPreviewStage2({ blockKey, data }) {
  if (blockKey === "about.timeline") return <TimelinePreview data={data} />;
  if (blockKey === "about.team") return <TeamPreview data={data} />;
  if (blockKey === "alumni.stats") return <AlumniStatsPreview data={data} />;
  if (blockKey === "alumni.graduates") return <GraduatesPreview data={data} />;
  if (blockKey === "studentLife.wellbeing")
    return <WellbeingPreview data={data} />;
  if (blockKey === "privacy.policy") return <PrivacyPreview data={data} />;
  return null;
}
