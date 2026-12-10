import { useEffect, useState } from "react";
import { DEFAULT_ADMISSION_CAMPAIGN } from "@/data/admissions/exam";
import { getAdmissionCampaign } from "@/helpers/getAdmissionCampaign";

export function useAdmissionCampaign() {
  const [liveCampaign, setLiveCampaign] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getAdmissionCampaign(controller.signal)
      .then((campaign) => {
        if (!controller.signal.aborted && campaign) {
          setLiveCampaign(campaign);
        }
      })
      .catch(() => {
        // Conserva el contenido base institucional si el servicio no responde.
      });
    return () => controller.abort();
  }, []);

  return {
    campaign: liveCampaign ?? DEFAULT_ADMISSION_CAMPAIGN,
    isLive: Boolean(liveCampaign),
  };
}
