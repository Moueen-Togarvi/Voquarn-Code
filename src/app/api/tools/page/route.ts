import { checkRateLimit, readJsonBody } from "@/lib/request-security";
import { getPublicPage } from "@/lib/public-page";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const error = (message: string, status: number) =>
    Response.json({ message }, { status });
  if (
    request.headers.get("origin") !== new URL(request.url).origin ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return error("Open this tool directly on Voquarn.", 403);
  try {
    const { url } = await readJsonBody<{ url: string }>(request, 4096);
    if (typeof url !== "string" || url.length > 2048)
      return error("Enter a public web address.", 400);
    const bucket = await checkRateLimit(request, {
      namespace: "tools-page",
      limit: 10,
      windowMs: 60000,
    });
    if (!bucket.allowed)
      return error("Check limit reached. Try again in a minute.", 429);
    return Response.json(await getPublicPage(url), {
      headers: {
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return error(
      "Could not retrieve public HTML. Check the URL or paste the source instead.",
      422,
    );
  }
}
