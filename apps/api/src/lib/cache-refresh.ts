/**
 * After a publish, tells Next.js which cached content changed so the public
 * page is ready well within the 5-minute bound (CMS-02). The refresh
 * endpoint requires a secret known only to the API (design doc §6 threat
 * table) — a failure here never blocks the publish itself; the page just
 * keeps serving the last good copy until its normal revalidation window.
 */
export async function refreshPublicCache(tag: string): Promise<void> {
  const secret = process.env.CACHE_REFRESH_SECRET;
  if (!secret) return;

  const webOrigin = process.env.WEB_ORIGIN ?? "http://localhost:3000";
  try {
    await fetch(`${webOrigin}/api/internal/revalidate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Refresh-Secret": secret },
      body: JSON.stringify({ tag }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error(`[cache-refresh] failed to refresh tag "${tag}":`, err);
  }
}
