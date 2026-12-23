const MIN_FILL_MS = 2000;
const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type SpamCheckResult = "passed" | "failed" | "not_checked";

/**
 * INQ-10: blocks automated spam without most visitors solving a puzzle.
 * EXT-04: if Turnstile is unreachable or unconfigured, real visitors can
 * still submit — the inquiry is accepted and marked "not_checked".
 */
export async function checkSpam(input: {
  website: string;
  startedAt: number;
  spamToken?: string;
  remoteIp?: string;
}): Promise<SpamCheckResult> {
  if (input.website) return "failed";
  if (Date.now() - input.startedAt < MIN_FILL_MS) return "failed";

  const secretKey = process.env.TURNSTILE_SECRET_KEY;
  if (!secretKey) return "not_checked";
  if (!input.spamToken) return "failed";

  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: secretKey,
        response: input.spamToken,
        remoteip: input.remoteIp,
      }),
      signal: AbortSignal.timeout(5000),
    });
    const body = (await response.json()) as { success: boolean };
    return body.success ? "passed" : "failed";
  } catch {
    return "not_checked";
  }
}
