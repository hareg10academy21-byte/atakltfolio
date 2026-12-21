import type { CookieOptions, Request } from "express";

export function getSessionCookieOptions(req: Request): CookieOptions {
  // Embedded hosted previews are cross-site; direct local development is same-site HTTP.
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "").split(",")[0].trim();
  const localHttp = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  return { httpOnly: true, path: "/", sameSite: localHttp ? "lax" : "none", secure: !localHttp };
}
