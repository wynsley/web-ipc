import { createAdminClient } from "./adminClient";

const request = createAdminClient("admin/dashboard");

export function getDashboardPending() {
  return request("/pending");
}
