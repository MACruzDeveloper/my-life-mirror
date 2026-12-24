import { adminHandler } from "./adminHandler.js";

/** GET /api/admin/audit — ADM-03. Últimas anotaciones de auditoría. Solo admin. */
export default adminHandler({
  route: "/api/admin/audit",
  summary: "Últimas anotaciones de auditoría (ADM-03)",
  method: "GET",
  execute: (context, actor) => context.adminUsers.listAudit(actor),
});
