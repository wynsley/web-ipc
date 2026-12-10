import { Hono } from "hono";
import { authenticate } from "../../middleware/authenticate.js";
import { adminRequest, noStore } from "../../middleware/adminRequest.js";

export function createAdminDashboardRoutes(dashboard, auth, config) {
  const routes = new Hono();
  routes.use("*", noStore, adminRequest(config), authenticate(auth));
  routes.get("/pending", async (c) =>
    c.json({ data: await dashboard.getPending(c.get("actor").admin.role) }),
  );
  return routes;
}
