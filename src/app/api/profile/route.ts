import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { profileSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
import { z } from "zod";
import { v2 as cloudinary } from "cloudinary";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

const mediaSchema = z.object({
  kind: z.enum(["image", "cv"]),
  url: z.string().url().nullable(),
  publicId: z.string().nullable(),
}).refine(value => Boolean(value.url) === Boolean(value.publicId), "URL and asset ID must both be set or both be empty");

const managedProfileMedia = (kind: "image" | "cv", publicId: string | null) => {
  if (!publicId) return false;
  return kind === "image"
    ? /^portfolio\/profile\/[A-Za-z0-9_/-]+$/.test(publicId)
    : /^portfolio\/(cv|profile)\/[A-Za-z0-9_/-]+$/.test(publicId);
};

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const parsed = mediaSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid profile media" }, { status: 400 });
    const { kind, url, publicId } = parsed.data;
    if (url) {
      const assetUrl = new URL(url);
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      if (assetUrl.protocol !== "https:" || assetUrl.hostname !== "res.cloudinary.com" || !cloudName || !assetUrl.pathname.startsWith(`/${cloudName}/`)) {
        return NextResponse.json({ error: "Profile media must be hosted in the configured Cloudinary account" }, { status: 400 });
      }
      if (!managedProfileMedia(kind, publicId)) return NextResponse.json({ error: "Invalid Cloudinary asset ID for this profile field" }, { status: 400 });
    }

    const current = await prisma.profile.findFirst();
    const oldPublicId = kind === "image" ? current?.imagePublicId : current?.cvPublicId;
    const oldUrl = kind === "image" ? current?.imageUrl : current?.cvUrl;
  const oldResourceType = kind === "image" || oldUrl?.includes("/image/upload/") ? "image" : "raw";
    const profile = current
      ? await prisma.profile.update({ where: { id: current.id }, data: kind === "image" ? { imageUrl: url, imagePublicId: publicId } : { cvUrl: url, cvPublicId: publicId } })
      : await prisma.profile.create({ data: kind === "image" ? { imageUrl: url, imagePublicId: publicId } : { cvUrl: url, cvPublicId: publicId } });

    let mediaCleanupRequired = false;
    if (oldPublicId && oldPublicId !== publicId && managedProfileMedia(kind, oldPublicId)) {
      if (isCloudinaryConfigured()) {
        try { await cloudinary.uploader.destroy(oldPublicId, { resource_type: oldResourceType }); }
        catch { mediaCleanupRequired = true; }
      } else mediaCleanupRequired = true;
    }
    return NextResponse.json({ profile, mediaCleanupRequired });
  } catch (error) { return handleError(error); }
}

export async function PUT(request: Request) { try { await requireAdmin(); const parsed = profileSchema.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid profile" }, { status: 400 }); const current = await prisma.profile.findFirst(); const profile = current ? await prisma.profile.update({ where: { id: current.id }, data: { ...parsed.data, email: parsed.data.email || null } }) : await prisma.profile.create({ data: { ...parsed.data, email: parsed.data.email || null } }); return NextResponse.json(profile); } catch (e) { return handleError(e); } }
