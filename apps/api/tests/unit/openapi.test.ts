import { readFileSync } from "node:fs";
import type { Router } from "express";
import { describe, expect, it } from "vitest";
import { OPERATIONS, buildOpenApi } from "../../src/openapi.js";
import { healthRouter } from "../../src/routes/health.route.js";
import { inquiriesRouter } from "../../src/modules/inquiries/routes.js";
import { publicContentRouter } from "../../src/routes/public-content.route.js";
import { authRouter } from "../../src/modules/auth/routes.js";
import { activityRouter as admin_activity } from "../../src/modules/admin/activity.routes.js";
import { commoditiesRouter as admin_commodities } from "../../src/modules/admin/commodities.routes.js";
import { inquiriesRouter as admin_inquiries } from "../../src/modules/admin/inquiries.routes.js";
import { mediaRouter as admin_media } from "../../src/modules/admin/media.routes.js";
import { pagesRouter as admin_pages } from "../../src/modules/admin/pages.routes.js";
import { peopleRouter as admin_people } from "../../src/modules/admin/people.routes.js";
import { projectsRouter as admin_projects } from "../../src/modules/admin/projects.routes.js";
import { settingsRouter as admin_settings } from "../../src/modules/admin/settings.routes.js";
import { usersRouter as admin_users } from "../../src/modules/admin/users.routes.js";

function routes(router: Router, prefix = ""): string[] {
  return router.stack.flatMap((layer) => {
    const route = layer.route as unknown as { path: string; methods: Record<string, boolean> } | undefined;
    if (!route) return [];
    const path = prefix + route.path.replace(/:(\w+)/g, "{$1}");
    return Object.keys(route.methods).map((method) => `${method} ${path}`);
  });
}

describe("OpenAPI document (API-06)", () => {
  it("lists exactly the routes the API serves", () => {
    const served = [
      ...[healthRouter, inquiriesRouter, publicContentRouter, authRouter].flatMap((r) => routes(r)),
      ...[admin_activity, admin_commodities, admin_inquiries, admin_media, admin_pages, admin_people, admin_projects, admin_settings, admin_users].flatMap((r) => routes(r, "/admin")),
    ];
    expect(OPERATIONS.map((o) => `${o.method} ${o.path}`).sort()).toEqual(served.sort());
  });

  it("matches the committed docs/openapi.json (run `npm run openapi --workspace apps/api`)", () => {
    const committed = JSON.parse(readFileSync(new URL("../../../../docs/openapi.json", import.meta.url), "utf8"));
    expect(committed).toEqual(JSON.parse(JSON.stringify(buildOpenApi())));
  });
});
