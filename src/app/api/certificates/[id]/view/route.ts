import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

/** Public, read-only PDF delivery. The source URL comes only from a published DB record. */
export async function GET(request: Request, context: Context) {
  const { id } = await context.params;
  const certificate = await prisma.certificate.findFirst({
    where: { id, published: true },
    select: { title: true, mediaUrl: true },
  });
  if (!certificate?.mediaUrl) return NextResponse.json({ error: "Certificate not found" }, { status: 404 });

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  let source: URL;
  try {
    source = new URL(certificate.mediaUrl);
  } catch {
    return NextResponse.json({ error: "Certificate file URL is invalid" }, { status: 404 });
  }

  const assetPath = `/${cloudName}/`;
  const isCloudinaryAsset = Boolean(cloudName)
    && source.protocol === "https:"
    && source.hostname === "res.cloudinary.com"
    && source.pathname.startsWith(assetPath)
    && (source.pathname.includes(`${assetPath}raw/upload/`) || source.pathname.includes(`${assetPath}image/upload/`));
  const isPdf = source.pathname.includes(`${assetPath}raw/upload/`) || source.pathname.includes(`${assetPath}image/upload/`) || /\.pdf$/i.test(source.pathname);
  if (!isCloudinaryAsset || !isPdf) return NextResponse.json({ error: "Certificate PDF is unavailable" }, { status: 404 });

  try {
    const range = request.headers.get("range");
    const upstream = await fetch(source, {
      headers: range ? { range } : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!upstream.ok && upstream.status !== 206) {
      if (upstream.status === 401 || upstream.status === 403) {
        return new Response("Enable PDF delivery in the Cloudinary Security settings to display this certificate.", {
          status: 502,
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      }
      return new Response("Certificate file could not be retrieved.", { status: 502 });
    }

    const safeTitle = certificate.title.replace(/[^\p{L}\p{N}._ -]/gu, "").trim().slice(0, 100) || "certificate";
    const headers = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="certificate.pdf"; filename*=UTF-8''${encodeURIComponent(`${safeTitle}.pdf`)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    });
    for (const name of ["content-length", "content-range", "accept-ranges"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return new Response("Certificate file could not be retrieved.", { status: 502 });
  }
}
