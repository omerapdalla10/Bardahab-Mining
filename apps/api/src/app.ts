import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { requestId } from "./middleware/requestId.js";
import { requireSameOrigin } from "./middleware/same-origin.js";
import { authRouter } from "./modules/auth/routes.js";
import { activityRouter } from "./modules/admin/activity.routes.js";
import { commoditiesRouter } from "./modules/admin/commodities.routes.js";
import { inquiriesRouter as adminInquiriesRouter } from "./modules/admin/inquiries.routes.js";
import { mediaRouter } from "./modules/admin/media.routes.js";
import { pagesRouter } from "./modules/admin/pages.routes.js";
import { peopleRouter } from "./modules/admin/people.routes.js";
import { projectsRouter } from "./modules/admin/projects.routes.js";
import { settingsRouter } from "./modules/admin/settings.routes.js";
import { usersRouter } from "./modules/admin/users.routes.js";
import { inquiriesRouter } from "./modules/inquiries/routes.js";
import { publicContentRouter } from "./routes/public-content.route.js";
import { healthRouter } from "./routes/health.route.js";

export function createApp() {
  const app = express();

  // Behind the host's reverse proxy in production, so req.ip reflects the
  // real visitor address for rate limiting (INQ-11), not the proxy's. A hop
  // count, never `true`: `true` believes whatever address the visitor writes
  // into X-Forwarded-For. Set TRUST_PROXY_HOPS to match the real hosting.
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 1));

  app.use(requestId);
  app.use(helmet());
  app.use(
    cors({
      origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  // TEC-06 (dev only): local disk stand-in for cloud file storage.
  app.use(
    "/uploads",
    // Helmet's default would stop the website, on another origin, showing these.
    express.static(path.resolve(process.cwd(), "uploads"), {
      setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
    }),
  );

  app.use("/api", healthRouter);
  app.use("/api", inquiriesRouter);
  app.use("/api", publicContentRouter);

  // SEC-07: the Origin check guards the cookie-authenticated routes
  // (CSRF only matters where a session cookie is sent automatically) — the
  // public endpoints above carry no session and need no origin check.
  app.use("/api/auth", requireSameOrigin);
  app.use("/api/admin", requireSameOrigin);

  app.use("/api", authRouter);
  app.use("/api/admin", adminInquiriesRouter);
  app.use("/api/admin", peopleRouter);
  app.use("/api/admin", usersRouter);
  app.use("/api/admin", activityRouter);
  app.use("/api/admin", pagesRouter);
  app.use("/api/admin", commoditiesRouter);
  app.use("/api/admin", projectsRouter);
  app.use("/api/admin", mediaRouter);
  app.use("/api/admin", settingsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
