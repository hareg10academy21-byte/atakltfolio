import { NextResponse } from "next/server";
export function jsonError(message: string, status: number) { return NextResponse.json({ error: message }, { status }); }
export function handleError(error: unknown) {
  if (error instanceof Error && error.message === "Unauthorized") return jsonError("Authentication required", 401);
  const code = typeof error === "object" && error !== null && "code" in error
    ? String(error.code)
    : "";
  console.error("[api] request failed", {
    code: code || "unknown",
    name: error instanceof Error ? error.name : "UnknownError",
  });
  if (code === "P1001" || code === "P1002" || code === "P1003") {
    return jsonError("The database is unavailable. Start PostgreSQL and check DATABASE_URL, then try again.", 503);
  }
  if (code === "P2002") return jsonError("A record with one of these unique values already exists. Check the slug or name and try again.", 409);
  if (code === "P2025") return jsonError("The record could not be found. Refresh the dashboard and try again.", 404);
  return jsonError("An unexpected error occurred", 500);
}
