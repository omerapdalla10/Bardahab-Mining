import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { Page } from "../../src/db/models/page.js";
import { makeUser } from "../helpers/make-user.js";
import { loginAsNewUser } from "../helpers/login.js";

const app = createApp();
const ORIGIN = "http://localhost:3000";

describe("page wording and pictures", () => {
  let agent: Awaited<ReturnType<typeof loginAsNewUser>>;

  beforeAll(async () => {
    const editor = await makeUser("editor");
    agent = await loginAsNewUser(app, editor.email);
    await Page.init();
  });

  const draft = (content: object) => ({ seoTitle: "Header & footer", seoDescription: "All pages", sections: [], content });

  it("creates the header and footer page on first use, then publishes its values", async () => {
    expect((await agent.get("/api/admin/pages/site")).status).toBe(200);
    const content = {
      "nav.about": "Who we are",
      "logo.dark": { url: "http://localhost:4000/uploads/a.webp", alt: "Logo" },
      "footer.social": [{ label: "LinkedIn", href: "https://example.com" }],
    };
    expect((await agent.patch("/api/admin/pages/site").set("Origin", ORIGIN).send(draft(content))).status).toBe(200);
    expect((await request(app).get("/api/pages/site")).status).toBe(404);
    expect((await agent.post("/api/admin/pages/site/publish").set("Origin", ORIGIN)).status).toBe(200);
    expect((await request(app).get("/api/pages/site")).body.content).toEqual(content);
  });

  it("refuses a script address as a picture", async () => {
    const res = await agent
      .patch("/api/admin/pages/site")
      .set("Origin", ORIGIN)
      .send(draft({ "logo.dark": { url: "javascript:alert(1)", alt: "" } }));
    expect(res.status).toBe(422);
  });
});
