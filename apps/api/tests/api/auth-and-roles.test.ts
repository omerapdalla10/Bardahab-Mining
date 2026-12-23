import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { User } from "../../src/db/models/user.js";
import { makeUser, TEST_PASSWORD } from "../helpers/make-user.js";
import { loginAsNewUser } from "../helpers/login.js";

const app = createApp();
const ORIGIN = "http://localhost:3000";

const ADMIN_ONLY_ROUTES: { method: "get" | "post" | "patch" | "delete"; path: string }[] = [
  { method: "get", path: "/api/admin/inquiries/export" },
  { method: "get", path: "/api/admin/users" },
  { method: "get", path: "/api/admin/activity" },
  { method: "get", path: "/api/admin/settings" },
  { method: "get", path: "/api/admin/people?email=a@b.com" },
];

describe("Admin routes without a session (AT-07, AT-16)", () => {
  it.each(ADMIN_ONLY_ROUTES)("rejects $method $path with 401 when signed out", async ({ method, path }) => {
    const res = await request(app)[method](path);
    expect(res.status).toBe(401);
  });

  it("rejects GET /api/admin/inquiries with 401 when signed out", async () => {
    const res = await request(app).get("/api/admin/inquiries");
    expect(res.status).toBe(401);
  });
});

describe("Role enforcement (USR-02)", () => {
  it("lets an inquiry handler list inquiries but not export or delete them", async () => {
    const handler = await makeUser("inquiry_handler");
    const agent = await loginAsNewUser(app, handler.email);

    const list = await agent.get("/api/admin/inquiries");
    expect(list.status).toBe(200);

    const exportRes = await agent.get("/api/admin/inquiries/export");
    expect(exportRes.status).toBe(403);

    const deleteRes = await agent.delete("/api/admin/inquiries/000000000000000000000000").set("Origin", ORIGIN);
    expect(deleteRes.status).toBe(403);
  });

  it("blocks an editor from reading inquiries or managing users", async () => {
    const editor = await makeUser("editor");
    const agent = await loginAsNewUser(app, editor.email);

    const inquiries = await agent.get("/api/admin/inquiries");
    expect(inquiries.status).toBe(403);

    const users = await agent.get("/api/admin/users");
    expect(users.status).toBe(403);

    const pages = await agent.get("/api/admin/pages");
    expect(pages.status).toBe(200);
  });

  it("lets an administrator do everything a handler and an editor can", async () => {
    const admin = await makeUser("administrator");
    const agent = await loginAsNewUser(app, admin.email);

    expect((await agent.get("/api/admin/inquiries")).status).toBe(200);
    expect((await agent.get("/api/admin/users")).status).toBe(200);
    expect((await agent.get("/api/admin/pages")).status).toBe(200);
  });
});

describe("Session and CSRF (SEC-07)", () => {
  it("rejects a state-changing admin request from the wrong Origin", async () => {
    const admin = await makeUser("administrator");
    const agent = await loginAsNewUser(app, admin.email);

    const res = await agent
      .post("/api/auth/logout")
      .set("Origin", "http://evil.example.com");
    expect(res.status).toBe(403);
  });

  it("ends the session on logout", async () => {
    const admin = await makeUser("administrator");
    const agent = await loginAsNewUser(app, admin.email);

    expect((await agent.get("/api/auth/me")).status).toBe(200);
    await agent.post("/api/auth/logout").set("Origin", ORIGIN);
    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });
});

describe("Account lockout (USR-04)", () => {
  it("locks the account after 5 failed attempts and gives a generic error either way", async () => {
    const user = await makeUser("inquiry_handler");

    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .post("/api/auth/login")
        .set("Origin", ORIGIN)
        .send({ email: user.email, password: "wrong-password" });
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
    }

    const lockedRes = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ email: user.email, password: TEST_PASSWORD }); // even the correct password
    expect(lockedRes.status).toBe(423);
    expect(lockedRes.body.error.code).toBe("ACCOUNT_LOCKED");
  });

  it("gives the same error for an unknown email as for a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ email: "nobody-here@example.com", password: "whatever12345" });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
  });
});

describe("Disabling a user ends their sessions (USR-02, design doc §6)", () => {
  it("signs a disabled user out immediately", async () => {
    const target = await makeUser("editor");
    const agent = await loginAsNewUser(app, target.email);
    expect((await agent.get("/api/auth/me")).status).toBe(200);

    await User.updateOne({ email: target.email }, { $set: { active: false } });

    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });
});
