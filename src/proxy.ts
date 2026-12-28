import { NextResponse, type NextRequest } from "next/server";
import { SUITES } from "@/lib/suites";

export function proxy(request: NextRequest) {
  const suite = SUITES.find(({ id }) => id === request.nextUrl.searchParams.get("suite"));
  const destination = new URL("/contact", request.nextUrl.origin);
  if (suite) destination.hash = `suite-${suite.id}`;
  return NextResponse.redirect(destination, 308);
}

export const config = {
  matcher: [{ source: "/contact", has: [{ type: "query", key: "suite" }] }],
};
