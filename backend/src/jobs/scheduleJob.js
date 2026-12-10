import { logError } from "../infrastructure/logging.js";

// Ejecuta `task` tras `firstDelayMs` y luego cada `intervalMs`, sin solaparse.
// Devuelve una función que detiene el ciclo y espera a la ejecución en curso.
export function scheduleJob({
  event,
  failedEvent = event + "_failed",
  task,
  firstDelayMs,
  intervalMs,
  shouldLog,
}) {
  let stopped = false;
  let timer;
  let running = Promise.resolve();

  function run() {
    running = Promise.resolve()
      .then(task)
      .then((result) => {
        if (shouldLog(result)) console.log(JSON.stringify({ event, ...result }));
      })
      .catch((error) => logError(failedEvent, error))
      .finally(() => {
        if (!stopped) timer = setTimeout(run, intervalMs).unref();
      });
  }

  timer = setTimeout(run, firstDelayMs).unref();
  return async () => {
    stopped = true;
    clearTimeout(timer);
    await running;
  };
}
