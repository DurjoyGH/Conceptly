import "server-only";
import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { z } from "zod";

const CACHE_HEADER = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";

type ErrorCode = "invalid_request" | "not_found" | "internal_error";

export function ok<T>(data: T): NextResponse {
  return NextResponse.json({ data }, { headers: { "Cache-Control": CACHE_HEADER } });
}

export function fail(status: number, code: ErrorCode, message: string): NextResponse {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** Turns validation errors into 400s and hides every other failure behind a generic 500. */
export async function handle(run: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await run();
  } catch (error) {
    // Next.js signals "render this at request time" by throwing. That is not a failure.
    unstable_rethrow(error);
    if (error instanceof z.ZodError) {
      const fields = error.issues.map((issue) => issue.path.join(".") || "request");
      return fail(400, "invalid_request", `Invalid value for: ${[...new Set(fields)].join(", ")}`);
    }
    console.error("API request failed", error);
    return fail(500, "internal_error", "Something went wrong");
  }
}
