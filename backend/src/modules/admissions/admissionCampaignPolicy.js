import { AppError } from "../../middleware/errors.js";

const limaDayFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Lima",
});

const limaDisplayFormatter = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "America/Lima",
});

export function examEndOfDayLima(examDate) {
  const day = limaDayFormatter.format(new Date(examDate));
  return new Date(`${day}T23:59:59.999-05:00`);
}

export function isCampaignExpired(campaign, now = new Date()) {
  if (!campaign || campaign.status !== "published" || !campaign.examDate) {
    return false;
  }
  return now.getTime() > examEndOfDayLima(campaign.examDate).getTime();
}

export function formatExamDateLabel(examDate) {
  return limaDisplayFormatter.format(new Date(examDate));
}

export function assertValidExamDate(examDate, now = new Date()) {
  if (!examDate) return;
  if (examEndOfDayLima(examDate).getTime() <= now.getTime()) {
    throw new AppError(
      422,
      "INVALID_EXAM_DATE",
      "La fecha del examen debe corresponder a hoy o a una fecha futura.",
      { examDate: ["La fecha del examen debe corresponder a hoy o a una fecha futura."] },
    );
  }
}

export const campaignAlreadyOpen = () =>
  new AppError(
    409,
    "CAMPAIGN_ALREADY_OPEN",
    "Ya existe una convocatoria vigente o en preparación. Finalízala antes de crear otra.",
  );

export const campaignFinishedError = () =>
  new AppError(
    409,
    "CAMPAIGN_FINISHED",
    "Las convocatorias finalizadas son históricas y no se pueden modificar.",
  );
