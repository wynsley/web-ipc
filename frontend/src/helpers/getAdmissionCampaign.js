export async function getAdmissionCampaign(signal) {
  const response = await fetch("/api/v1/admissions/campaign", {
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
      : AbortSignal.timeout(15000),
    credentials: "omit",
  });
  if (!response.ok) throw new Error("No se pudo cargar la convocatoria.");
  const { data } = await response.json();
  return data?.campaign ?? null;
}
