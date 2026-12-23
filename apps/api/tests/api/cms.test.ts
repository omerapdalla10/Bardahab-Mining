import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { Page } from "../../src/db/models/page.js";
import { makeUser } from "../helpers/make-user.js";
import { loginAsNewUser } from "../helpers/login.js";

const app = createApp();
const ORIGIN = "http://localhost:3000";

describe("CMS draft → publish → restore (AT-06, CMS-01 to CMS-03)", () => {
  let agent: Awaited<ReturnType<typeof loginAsNewUser>>;

  beforeAll(async () => {
    const editor = await makeUser("editor");
    agent = await loginAsNewUser(app, editor.email);

    await Page.findOneAndUpdate(
      { slug: "cms-test-page", locale: "en" },
      {
        $setOnInsert: {
          slug: "cms-test-page",
          menuLabel: "CMS Test",
          locale: "en",
          draft: { seoTitle: "Original", seoDescription: "Original description", sections: [] },
          published: null,
          revision: 0,
        },
      },
      { upsert: true },
    );
  });

  it("a draft edit never appears on the public endpoint until published", async () => {
    const before = await request(app).get("/api/pages/cms-test-page");
    expect(before.status).toBe(404); // never published yet

    const patchRes = await agent
      .patch("/api/admin/pages/cms-test-page")
      .set("Origin", ORIGIN)
      .send({ seoTitle: "Edited title", seoDescription: "Edited description", sections: [] });
    expect(patchRes.status).toBe(200);

    const stillNotPublic = await request(app).get("/api/pages/cms-test-page");
    expect(stillNotPublic.status).toBe(404);
  });

  it("publishing makes the draft visible on the public endpoint", async () => {
    const publishRes = await agent.post("/api/admin/pages/cms-test-page/publish").set("Origin", ORIGIN);
    expect(publishRes.status).toBe(200);

    const publicRes = await request(app).get("/api/pages/cms-test-page");
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.seoTitle).toBe("Edited title");
  });

  it("keeps a version history and can restore an old version into the draft", async () => {
    // Make a second, different edit and publish it.
    await agent
      .patch("/api/admin/pages/cms-test-page")
      .set("Origin", ORIGIN)
      .send({ seoTitle: "Second edit", seoDescription: "Second description", sections: [] });
    await agent.post("/api/admin/pages/cms-test-page/publish").set("Origin", ORIGIN);

    const versionsRes = await agent.get("/api/admin/pages/cms-test-page/versions");
    expect(versionsRes.status).toBe(200);
    expect(versionsRes.body.versions.length).toBeGreaterThanOrEqual(2);

    const firstVersion = versionsRes.body.versions[versionsRes.body.versions.length - 1];
    const restoreRes = await agent
      .post("/api/admin/pages/cms-test-page/restore")
      .set("Origin", ORIGIN)
      .send({ version: firstVersion.version });

    expect(restoreRes.status).toBe(200);
    expect(restoreRes.body.page.draft.seoTitle).toBe(firstVersion.snapshot.seoTitle);

    // Restoring only touches the draft — the live (published) page is unchanged.
    const publicRes = await request(app).get("/api/pages/cms-test-page");
    expect(publicRes.body.seoTitle).toBe("Second edit");
  });

  it("rejects a page section that doesn't match the typed schema (CMS-01: no free HTML)", async () => {
    const res = await agent
      .patch("/api/admin/pages/cms-test-page")
      .set("Origin", ORIGIN)
      .send({
        seoTitle: "x",
        seoDescription: "x",
        sections: [{ type: "hero", headline: "<script>alert(1)</script>" }], // missing required fields
      });
    expect(res.status).toBe(422);
  });
});
