import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Called by the API right after a publish. Requires a secret known only to
 * the API (design doc §6 threat table: "False cache refresh") so an outside
 * caller can't force a refresh or probe for tag names.
 */
export async function POST(request: Request) {
  const secret = request.headers.get("X-Refresh-Secret");
  if (!secret || secret !== process.env.CACHE_REFRESH_SECRET) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const tag = body?.tag;
  if (typeof tag !== "string" || !tag) {
    return NextResponse.json({ error: "missing tag" }, { status: 422 });
  }

  revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ revalidated: true, tag });
}
