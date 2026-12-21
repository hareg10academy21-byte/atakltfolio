import { prisma } from "@/lib/prisma";

const cvFileName = "Haregeweyn-Ataklt-Reda-CV.pdf";
const maxPdfBytes = 5 * 1024 * 1024;

function responseError(message: string, status: number) {
  return new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
}

export async function deliverProfileCv(disposition: "inline" | "attachment") {
  try {
    const profile = await prisma.profile.findFirst({ select: { cvUrl: true, cvPublicId: true } });
    if (!profile?.cvUrl || !profile.cvPublicId) return responseError("CV is currently unavailable.", 404);

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const url = new URL(profile.cvUrl);
    const managedPublicId = /^portfolio\/(cv|profile)\/[A-Za-z0-9_/-]+(?:\.pdf)?$/i.test(profile.cvPublicId);
    const managedUrlPath = url.pathname.includes("/raw/upload/") &&
      (url.pathname.includes("/portfolio/cv/") || url.pathname.includes("/portfolio/profile/"));
    const decodedPath = decodeURIComponent(url.pathname);
    const publicIdMatchesUrl = decodedPath.endsWith(`/${profile.cvPublicId}`) || decodedPath.endsWith(`/${profile.cvPublicId}.pdf`);
    if (!cloudName || url.protocol !== "https:" || url.hostname !== "res.cloudinary.com" || !url.pathname.startsWith(`/${cloudName}/`) || !managedPublicId || !managedUrlPath || !publicIdMatchesUrl) {
      return responseError("The saved CV reference is not a public raw Cloudinary asset in the configured CV folder.", 404);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    let upstream: Response;
    try { upstream = await fetch(url, { signal: controller.signal, redirect: "error", cache: "no-store" }); }
    finally { clearTimeout(timeout); }
    if (!upstream.ok) return responseError("The saved CV could not be retrieved from Cloudinary. Please upload it again from Admin → Profile.", upstream.status === 404 ? 404 : 502);
    if (upstream.headers.get("content-length") && Number(upstream.headers.get("content-length")) > maxPdfBytes) return responseError("The saved CV exceeds the allowed file size.", 502);

    const bytes = new Uint8Array(await upstream.arrayBuffer());
    if (bytes.length < 5 || bytes.length > maxPdfBytes || String.fromCharCode(...bytes.slice(0, 5)) !== "%PDF-") return responseError("Cloudinary did not return a valid PDF for the saved CV.", 502);
    const finalHost = new URL(upstream.url || url).hostname;
    if (!(finalHost === "res.cloudinary.com" || finalHost.endsWith(".cloudinary.com"))) return responseError("The CV delivery host is not trusted.", 502);

    return new Response(bytes, { status: 200, headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="${cvFileName}"`,
      "Content-Length": String(bytes.length),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    console.error("[cv delivery] request failed", { name: error instanceof Error ? error.name : "UnknownError" });
    return responseError("The CV could not be retrieved right now. Please try again later.", 502);
  }
}
