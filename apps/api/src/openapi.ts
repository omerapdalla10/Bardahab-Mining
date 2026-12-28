import { z } from "zod";
import * as s from "@bardahab/shared";

type Access = "public" | "staff" | "editor, administrator" | "inquiry_handler, administrator" | "administrator";
type Method = "get" | "post" | "patch" | "delete";

interface Operation {
  method: Method;
  path: string;
  summary: string;
  access: Access;
  body?: z.ZodType;
  query?: z.ZodObject;
}

const EDIT: Access = "editor, administrator";
const HANDLE: Access = "inquiry_handler, administrator";
const ADMIN: Access = "administrator";

function op(method: Method, path: string, access: Access, summary: string, extra: Partial<Operation> = {}): Operation {
  return { method, path, access, summary, ...extra };
}

export const OPERATIONS: Operation[] = [
  op("get", "/health", "public", "Backend and database status"),
  op("get", "/health/delivery", "public", "Email delivery faults"),
  op("post", "/inquiries", "public", "Submit the inquiry form", { body: s.inquirySchema }),
  op("get", "/pages/{slug}", "public", "Read a published page"),
  op("get", "/commodities", "public", "Visible mineral categories"),
  op("get", "/projects", "public", "Published project entries"),
  op("get", "/settings/contact", "public", "Public contact details"),

  op("post", "/auth/login", "public", "Check email and password", { body: s.loginSchema }),
  op("post", "/auth/totp/setup/confirm", "public", "Finish second-factor setup", { body: s.totpSetupConfirmSchema }),
  op("post", "/auth/login/verify", "public", "Check the second factor", { body: s.totpCodeSchema }),
  op("post", "/auth/logout", "staff", "Sign out"),
  op("get", "/auth/me", "staff", "Who is signed in"),
  op("post", "/auth/reset", "public", "Ask for a password reset link", { body: s.passwordResetRequestSchema }),
  op("post", "/auth/reset/confirm", "public", "Set a new password", { body: s.passwordResetConfirmSchema }),
  op("post", "/auth/invite/accept", "public", "Accept a staff invitation", { body: s.inviteAcceptSchema }),

  op("get", "/admin/inquiries", HANDLE, "List and search inquiries", { query: s.inquiryListQuerySchema }),
  op("get", "/admin/inquiries/export", ADMIN, "Export inquiries as CSV", {
    query: s.inquiryListQuerySchema.omit({ page: true, pageSize: true }),
  }),
  op("get", "/admin/inquiries/{id}", HANDLE, "Read one inquiry"),
  op("patch", "/admin/inquiries/{id}", HANDLE, "Change status or assignee", { body: s.updateInquirySchema }),
  op("post", "/admin/inquiries/{id}/notes", HANDLE, "Add a note", { body: s.addInquiryNoteSchema }),
  op("delete", "/admin/inquiries/{id}", ADMIN, "Delete an inquiry"),

  op("get", "/admin/people", ADMIN, "Find one person's data", { query: s.findPersonSchema }),
  op("get", "/admin/people/export", ADMIN, "Export one person's data", { query: s.findPersonSchema }),
  op("delete", "/admin/people", ADMIN, "Remove one person's data", { query: s.findPersonSchema }),

  op("get", "/admin/users", ADMIN, "List staff"),
  op("post", "/admin/users", ADMIN, "Invite staff", { body: s.inviteUserSchema }),
  op("patch", "/admin/users/{id}", ADMIN, "Change role or disable", { body: s.updateUserSchema }),
  op("get", "/admin/activity", ADMIN, "Activity log (page, pageSize up to 100)"),
  op("get", "/admin/settings", ADMIN, "Read settings"),
  op("patch", "/admin/settings", ADMIN, "Change contact details and routing", { body: s.updateSettingsSchema }),

  op("get", "/admin/pages", EDIT, "List pages"),
  op("get", "/admin/pages/{slug}", EDIT, "Read a page with its draft"),
  op("patch", "/admin/pages/{slug}", EDIT, "Save a draft", { body: s.updatePageDraftSchema }),
  op("post", "/admin/pages/{slug}/publish", EDIT, "Publish the draft"),
  op("get", "/admin/pages/{slug}/versions", EDIT, "Version history"),
  op("post", "/admin/pages/{slug}/restore", EDIT, "Restore a version to the draft", { body: z.object({ version: z.number() }) }),

  op("get", "/admin/commodities", EDIT, "List mineral categories"),
  op("post", "/admin/commodities", EDIT, "Add a category", { body: s.createCommoditySchema }),
  op("patch", "/admin/commodities/{id}", EDIT, "Edit, show or hide a category", {
    body: s.commodityContentSchema.partial().extend({ visible: z.boolean().optional() }),
  }),
  op("post", "/admin/commodities/reorder", EDIT, "Change the order", { body: s.reorderCommoditiesSchema }),
  op("post", "/admin/commodities/{id}/publish", EDIT, "Publish a category"),
  op("delete", "/admin/commodities/{id}", ADMIN, "Delete a category"),

  op("get", "/admin/projects", EDIT, "List project entries"),
  op("post", "/admin/projects", EDIT, "Add a project", { body: s.projectContentSchema }),
  op("patch", "/admin/projects/{id}", EDIT, "Edit a project", { body: s.projectContentSchema.partial() }),
  op("post", "/admin/projects/{id}/publish", EDIT, "Publish a project"),
  op("delete", "/admin/projects/{id}", ADMIN, "Delete a project"),

  op("get", "/admin/media", EDIT, "List files"),
  op("post", "/admin/media", EDIT, "Upload a file (multipart: file, title, altText)"),
  op("patch", "/admin/media/{id}", EDIT, "Edit title or description", { body: s.updateMediaSchema }),
  op("delete", "/admin/media/{id}", ADMIN, "Delete a file"),
];

const json = (schema: z.ZodType) => z.toJSONSchema(schema, { io: "input", unrepresentable: "any" });

export function buildOpenApi() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const o of OPERATIONS) {
    const parameters: object[] = [...o.path.matchAll(/\{(\w+)\}/g)].map((m) => ({
      name: m[1],
      in: "path",
      required: true,
      schema: { type: "string" },
    }));
    if (o.query) {
      const { properties = {} } = json(o.query) as { properties?: Record<string, unknown> };
      for (const [name, schema] of Object.entries(properties)) parameters.push({ name, in: "query", schema });
    }
    (paths[o.path] ??= {})[o.method] = {
      summary: o.summary,
      description: `Access: ${o.access}.`,
      security: o.access === "public" ? [] : [{ session: [] }],
      ...(parameters.length > 0 && { parameters }),
      ...(o.body && { requestBody: { required: true, content: { "application/json": { schema: json(o.body) } } } }),
      responses: { "2XX": { description: "Success" }, "4XX": { description: "Error: { error: { code, message, requestId } }" } },
    };
  }
  return {
    openapi: "3.1.0",
    info: { title: "Bardahab website API", version: "1.0.0" },
    servers: [{ url: "/api" }],
    components: { securitySchemes: { session: { type: "apiKey", in: "cookie", name: "bmc_session" } } },
    paths,
  };
}
