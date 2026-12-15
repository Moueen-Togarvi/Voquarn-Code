import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { publicRoutes } from "@/lib/public-routes";
import { submitToIndexNow } from "@/lib/indexnow";
import { getSiteUrl } from "@/lib/site-url";

function validCronSecret(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!secret || secret.length < 32) return false;
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  return expectedBuffer.length === suppliedBuffer.length && timingSafeEqual(expectedBuffer, suppliedBuffer);
}

export async function GET(request: Request) {
  if (!validCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const siteUrl = getSiteUrl();
  try {
    const urls = (await publicRoutes()).map(route => new URL(route.path || "/", siteUrl).toString());
    const result = await submitToIndexNow(urls);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("submit-indexnow error:", error);
    return NextResponse.json({ error: "IndexNow submission failed" }, { status: 502 });
  }
}
