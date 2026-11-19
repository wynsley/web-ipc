import { fromLimaInputValue, toLimaInputValue } from "./eventDates";

const DEFAULT_VALUES = {
  eyebrow: "Admisión 2027-I",
  title: "Examen de admisión",
  introduction:
    "Empieza a construir tu futuro profesional en el Instituto Privado Celendín.",
  description:
    "Conoce nuestras carreras y consulta cómo participar en el proceso de admisión. Resuelve tus dudas antes de dar el siguiente paso.",
  guidanceTitle: "Prepárate para postular",
  guidance:
    "Consulta los requisitos, las fechas y la información del examen con un asesor.",
  ctaLabel: "Quiero orientación",
};

export function initialCampaignFormState(campaign, template) {
  const source = campaign ?? template ?? null;
  const isEdit = Boolean(campaign?.id);
  const isLocal = Boolean(
    isEdit && campaign.bannerUrl?.startsWith("/api/v1/media/"),
  );
  return {
    eyebrow: source?.eyebrow ?? DEFAULT_VALUES.eyebrow,
    title: source?.title ?? DEFAULT_VALUES.title,
    examDateInput: isEdit ? toLimaInputValue(campaign.examDate) : "",
    examDateLabel: isEdit ? (campaign.examDateLabel ?? "") : "",
    introduction: source?.introduction ?? DEFAULT_VALUES.introduction,
    description: source?.description ?? DEFAULT_VALUES.description,
    guidanceTitle: source?.guidanceTitle ?? DEFAULT_VALUES.guidanceTitle,
    guidance: source?.guidance ?? DEFAULT_VALUES.guidance,
    ctaLabel: source?.ctaLabel ?? DEFAULT_VALUES.ctaLabel,
    bannerAlt: isEdit ? (campaign.bannerAlt ?? "") : "",
    imageMode: isEdit && campaign.bannerUrl && !isLocal ? "url" : "upload",
    externalUrl:
      isEdit && campaign.bannerUrl && !isLocal ? campaign.bannerUrl : "",
    savedLocalUrl: isLocal ? campaign.bannerUrl : "",
  };
}

export function validateCampaignForm(form) {
  const errors = {};
  if (form.eyebrow.trim().length < 2)
    errors.eyebrow = "Ingresa una etiqueta de campaña (mínimo 2 caracteres).";
  if (form.title.trim().length < 2)
    errors.title = "Ingresa un título para la convocatoria.";
  if (!form.examDateInput)
    errors.examDate = "Selecciona la fecha y hora del examen.";
  if (form.introduction.trim().length < 5)
    errors.introduction = "Ingresa una introducción de al menos 5 caracteres.";
  if (form.description.trim().length < 5)
    errors.description = "Ingresa una descripción de al menos 5 caracteres.";
  if (form.guidanceTitle.trim().length < 2)
    errors.guidanceTitle = "Ingresa el título del bloque de orientación.";
  if (form.guidance.trim().length < 5)
    errors.guidance = "Ingresa el texto de orientación (mínimo 5 caracteres).";
  if (form.ctaLabel.trim().length < 2)
    errors.ctaLabel = "Indica el texto del botón principal.";
  if (form.imageMode === "url" && form.externalUrl.trim()) {
    try {
      const parsed = new URL(form.externalUrl.trim());
      if (parsed.protocol !== "https:") {
        errors.bannerUrl = "Usa una URL HTTPS válida.";
      }
    } catch {
      errors.bannerUrl = "Usa una URL HTTPS válida.";
    }
  }
  return errors;
}

export function buildCampaignPayload(form, initial, campaign, bannerUrl) {
  const examDate = fromLimaInputValue(
    form.examDateInput,
    initial.examDateInput,
    campaign?.examDate,
  );
  return {
    eyebrow: form.eyebrow.trim(),
    title: form.title.trim(),
    examDate,
    ...(form.examDateLabel.trim()
      ? { examDateLabel: form.examDateLabel.trim() }
      : {}),
    introduction: form.introduction.trim(),
    description: form.description.trim(),
    guidanceTitle: form.guidanceTitle.trim(),
    guidance: form.guidance.trim(),
    ctaLabel: form.ctaLabel.trim(),
    bannerUrl,
    bannerAlt: form.bannerAlt.trim(),
  };
}
