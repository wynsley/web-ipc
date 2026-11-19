const HOUR_MS = 3_600_000;

export function startAdmissionCampaignAutoFinish(maintenance) {
  let stopped = false;
  let timer;
  let running = Promise.resolve();

  function run() {
    running = maintenance
      .closeExpired()
      .then((result) => {
        if (result.finished) {
          console.log(JSON.stringify({ event: "admission.campaign_auto_finished", ...result }));
        }
      })
      .catch(() =>
        console.error(JSON.stringify({ event: "admission.campaign_auto_finish_failed" })),
      )
      .finally(() => {
        if (!stopped) timer = setTimeout(run, HOUR_MS).unref();
      });
  }

  timer = setTimeout(run, 3000).unref();
  return async () => {
    stopped = true;
    clearTimeout(timer);
    await running;
  };
}
