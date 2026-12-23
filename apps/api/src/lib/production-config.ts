const REQUIRED = [
  "MONGODB_URI",
  "WEB_ORIGIN",
  "TOTP_ENCRYPTION_KEY",
  "RATE_LIMIT_SECRET",
  "CACHE_REFRESH_SECRET",
];

/**
 * SEC-05: the code has development fallbacks for these so it runs with no
 * setup. In production they must come from the host's protected settings.
 */
export function findProductionConfigProblems(env: NodeJS.ProcessEnv): string[] {
  if (env.NODE_ENV !== "production") return [];
  return REQUIRED.filter((name) => !env[name] || env[name].startsWith("dev-only"));
}
