import { Hono } from "hono";
import { logError } from "../../infrastructure/logging.js";

// Sonda de disponibilidad para el proxy o el monitoreo: comprueba PostgreSQL con SELECT 1.
export function createHealthRoutes(db) {
  const routes = new Hono();
  routes.get("/", async (c) => {
    c.header("Cache-Control", "no-store");
    try {
      await db.$queryRaw`SELECT 1`;
      return c.json({ status: "ok", database: "ok" });
    } catch (error) {
      logError("health.database_unavailable", error, { requestId: c.get("requestId") });
      return c.json({ status: "error", database: "unavailable" }, 503);
    }
  });
  return routes;
}
