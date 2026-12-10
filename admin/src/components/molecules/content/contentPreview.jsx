import { Badge } from "../../atoms/badge";
import { Paragraph } from "../../atoms/paragraph";
import { Title } from "../../atoms/titles";
import { MEDIA_BLOCK_KEYS } from "../../../helpers/contentMeta";
import { ContentPreviewMedia } from "./contentPreviewMedia";
import { ContentPreviewStage2 } from "./contentPreviewStage2";

function ContactPreview({ data }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-line bg-soft/60 p-4">
        <Title level="h5" text="Encabezado y sede" />
        <Paragraph size="sm" className="mt-2 text-ink" text={data.address} />
        <Paragraph size="sm" className="mt-1" text={data.headerSchedule} />
        {data.mapsUrl && (
          <Paragraph
            size="sm"
            className="mt-1 break-all text-xs text-blue-light"
            text={data.mapsUrl}
          />
        )}
      </div>
      <div className="rounded-lg border border-line bg-soft/60 p-4">
        <Title level="h5" text="Pie de página y canales" />
        <Paragraph
          size="sm"
          className="mt-2 text-ink"
          text={`${data.scheduleDays} · ${data.scheduleHours}`}
        />
        <Paragraph size="sm" text={`Turnos: ${data.shiftsLabel}`} />
        <Paragraph
          size="sm"
          className="mt-1 text-xs"
          text={[
            data.phone && `Tel: ${data.phone}`,
            data.whatsappNumber && `WhatsApp: +${data.whatsappNumber}`,
            data.email && `Correo: ${data.email}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </div>
    </div>
  );
}

function FeesPreview({ data }) {
  return (
    <div className="rounded-xl border border-blue-light/30 bg-blue-deep p-5 text-white">
      <Paragraph
        variant="inherit"
        size="inherit"
        weight="inherit"
        align="inherit"
        className="font-hani text-lg font-bold"
      >
        {data.sectionTitle}
      </Paragraph>
      <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {data.items.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className="rounded-lg border border-white/15 bg-white/5 p-3"
          >
            <dt className="font-poppins text-xs text-white/75">{item.label}</dt>
            <dd className="mt-1 font-hani text-2xl font-bold text-orange">
              {data.currency} {item.amount}
            </dd>
          </div>
        ))}
      </dl>
      {data.footnote && (
        <Paragraph
          variant="inherit"
          size="inherit"
          weight="inherit"
          align="inherit"
          className="mt-4 border-t border-white/15 pt-3 font-poppins text-xs text-white/80"
        >
          {data.footnote}
        </Paragraph>
      )}
    </div>
  );
}

function StatsPreview({ data }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {data.items.map((item, index) => (
        <div
          key={index}
          className={`rounded-xl border p-4 text-center ${
            index === 1
              ? "border-blue-light/40 bg-blue-deep text-white"
              : "border-line bg-soft/60 text-ink"
          }`}
        >
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="font-hani text-3xl font-bold text-orange"
          >
            {item.prefix}
            {item.value}
            {item.suffix}
          </Paragraph>
          <Paragraph
            variant="inherit"
            size="inherit"
            weight="inherit"
            align="inherit"
            className="mt-1 font-poppins text-xs opacity-85"
          >
            {item.description}
          </Paragraph>
        </div>
      ))}
    </div>
  );
}

function ProcessPreview({ data }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-line bg-soft/60 p-4">
        <Title level="h5" text="Requisitos" />
        <ul className="mt-2 list-disc space-y-1 pl-5 font-poppins text-sm text-ink">
          {data.requirements.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <div className="mt-4 border-t border-line pt-3">
          <Badge variant="institutional" text={data.modality} />
          <Paragraph
            size="sm"
            className="mt-1.5"
            text={data.modalityDescription}
          />
          <Paragraph
            size="sm"
            className="mt-1 text-xs"
            text={`Turnos: ${data.shifts.join(" · ")}`}
          />
        </div>
      </div>
      <div className="rounded-lg border border-line bg-soft/60 p-4">
        <Title level="h5" text="Pasos del proceso" />
        <ol className="mt-2 space-y-2.5">
          {data.steps.map((step, index) => (
            <li key={index} className="font-poppins text-sm">
              <strong className="text-blue-light">
                {String(index + 1).padStart(2, "0")}.
              </strong>{" "}
              <strong className="text-ink">{step.title}</strong>
              <Paragraph
                variant="inherit"
                size="inherit"
                weight="inherit"
                align="inherit"
                className="text-xs text-muted"
              >
                {step.description}
              </Paragraph>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function IdentityPreview({ data }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-line bg-soft/60 p-4">
          <Title level="h5" text={data.missionTitle} />
          <Paragraph
            size="sm"
            className="mt-2 text-ink"
            text={data.missionText}
          />
        </div>
        <div className="rounded-lg border border-line bg-soft/60 p-4">
          <Title level="h5" text={data.visionTitle} />
          <Paragraph
            size="sm"
            className="mt-2 text-ink"
            text={data.visionText}
          />
        </div>
      </div>
      <div className="rounded-lg border border-line bg-soft/60 p-4">
        <Title level="h5" text="Valores institucionales" />
        <Paragraph size="sm" className="mt-1" text={data.valuesIntro} />
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {data.values.map((item, index) => (
            <li
              key={index}
              className="rounded-md border border-line bg-card p-2.5 font-poppins text-xs"
            >
              <strong className="text-ink">{item.title}:</strong>{" "}
              <span className="text-muted">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AgreementsPreview({ data }) {
  return (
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
  );
}

export function ContentPreview({ blockKey, data }) {
  if (!data) return null;
  if (blockKey === "site.contact") return <ContactPreview data={data} />;
  if (blockKey === "admissions.fees") return <FeesPreview data={data} />;
  if (blockKey === "home.stats") return <StatsPreview data={data} />;
  if (blockKey === "admissions.process") return <ProcessPreview data={data} />;
  if (blockKey === "about.identity") return <IdentityPreview data={data} />;
  if (blockKey === "home.agreements") return <AgreementsPreview data={data} />;
  if (MEDIA_BLOCK_KEYS.has(blockKey))
    return <ContentPreviewMedia blockKey={blockKey} data={data} />;
  return <ContentPreviewStage2 blockKey={blockKey} data={data} />;
}
