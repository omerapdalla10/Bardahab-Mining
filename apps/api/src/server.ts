import { createApp } from "./app.js";
import { connectDb } from "./db/connection.js";
import { applyInquiryValidation } from "./db/inquiry-validation.js";
import { startEmailRetryJob } from "./jobs/email-retry.js";
import { startRetentionJob } from "./jobs/retention.js";
import { findProductionConfigProblems } from "./lib/production-config.js";

const configProblems = findProductionConfigProblems(process.env);
if (configProblems.length > 0) {
  console.error(`Missing or development-only settings: ${configProblems.join(", ")}`);
  process.exit(1);
}

const PORT = process.env.PORT ?? 4000;
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bardahab";

// Defense in depth: a scheduled job or a stray async error should degrade
// (logged, visible in /api/health) rather than take the whole process down.
// The two known failure modes this was guarding against (email-retry and
// retention ticks racing DB startup) are now fixed at the source too.
process.on("unhandledRejection", (reason) => {
  console.error("[unhandledRejection]", reason);
});
process.on("uncaughtException", (err) => {
  console.error("[uncaughtException]", err);
});

connectDb(MONGODB_URI)
  .then(() =>
    // The live database account may not be allowed to do this; setup-db covers that.
    applyInquiryValidation().catch((err) => console.warn("Inquiry validation not applied:", err.message)),
  )
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
  });

startEmailRetryJob();
startRetentionJob();

const app = createApp();

app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});
