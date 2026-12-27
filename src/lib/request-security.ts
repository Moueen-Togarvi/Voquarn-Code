export class RequestBodyTooLargeError extends Error {}
export class InvalidJsonError extends Error {}

export async function readJsonBody<T>(request: Request, maxBytes: number): Promise<T> {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new RequestBodyTooLargeError("Request body is too large");
  }

  if (!request.body) throw new InvalidJsonError("Request body is required");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytesRead = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > maxBytes) {
        await reader.cancel();
        throw new RequestBodyTooLargeError("Request body is too large");
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(body) as T;
  } catch {
    throw new InvalidJsonError("Request body must be valid JSON");
  }
}

function getClientIp(headers: Headers) {
  if (process.env.VERCEL === "1") {
    return (
      headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headers.get("x-real-ip")?.trim() ||
      "unknown"
    );
  }

  if (process.env.CF_PAGES === "1" || process.env.CLOUDFLARE === "1") {
    return headers.get("cf-connecting-ip")?.trim() || "unknown";
  }

  return (
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("cf-connecting-ip")?.trim() ||
    "unknown"
  );
}

// Best-effort limiter held in memory: each serverless instance counts on its
// own and starts from zero, so it slows down repeat submissions but is not a
// global quota. The forms also carry a honeypot field.
const MAX_RATE_LIMIT_BUCKETS = 10_000;
const rateLimitBuckets = new Map<string, { count: number; windowEndsAt: number }>();

export function checkRateLimit(
  request: Request,
  options: { namespace: string; limit: number; windowMs: number },
) {
  const now = Date.now();
  const key = `${options.namespace}:${getClientIp(request.headers)}`;
  let bucket = rateLimitBuckets.get(key);

  if (!bucket || bucket.windowEndsAt <= now) {
    if (rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS) {
      for (const [storedKey, stored] of rateLimitBuckets) {
        if (stored.windowEndsAt <= now) rateLimitBuckets.delete(storedKey);
      }
      // Still full of live windows: drop the oldest so memory stays bounded.
      if (rateLimitBuckets.size >= MAX_RATE_LIMIT_BUCKETS) {
        rateLimitBuckets.delete(rateLimitBuckets.keys().next().value!);
      }
    }
    bucket = { count: 0, windowEndsAt: now + options.windowMs };
    rateLimitBuckets.set(key, bucket);
  }

  bucket.count += 1;
  return {
    allowed: bucket.count <= options.limit,
    retryAfter: Math.max(1, Math.ceil((bucket.windowEndsAt - now) / 1000)),
  };
}

export function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export function isValidEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isSafeHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}
