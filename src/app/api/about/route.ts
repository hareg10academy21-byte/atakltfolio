import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { aboutSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
import { cloudinary, isCloudinaryConfigured } from "@/lib/cloudinary";
import { aboutDefaults } from "@/lib/about-defaults";

function validAboutAsset(url: string, publicId: string) {
  try {
    const parsed = new URL(url);
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    return parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com" && Boolean(cloudName) && parsed.pathname.startsWith(`/${cloudName}/`) && /^portfolio\/about\/[A-Za-z0-9_/-]+$/.test(publicId);
  } catch { return false; }
}

async function removeOldAsset(publicId: string | null | undefined) {
  if (publicId && /^portfolio\/about\/[A-Za-z0-9_/-]+$/.test(publicId) && isCloudinaryConfigured()) await cloudinary.uploader.destroy(publicId, { resource_type: "image" }).catch(() => undefined);
}

export async function GET() {
  try {
    const about = await prisma.about.findFirst({ where: { id: "main", published: true }, select: { sectionLabel: true, sectionHeading: true, shortIntroduction: true, biography: true, additionalBiography: true, professionalTitle: true, education: true, institution: true, location: true, interests: true, highlights: true, careerGoals: true, personalInterests: true, imageUrl: true } });
    return NextResponse.json(about);
  } catch (error) { return handleError(error); }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const parsed = aboutSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid About details", details: parsed.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) }, { status: 400 });
    const { imageUrl, imagePublicId } = parsed.data;
    if (Boolean(imageUrl) !== Boolean(imagePublicId) || (imageUrl && !validAboutAsset(imageUrl, imagePublicId!))) return NextResponse.json({ error: "About image must belong to the configured Cloudinary account and About folder" }, { status: 400 });
    const previous = await prisma.about.findUnique({ where: { id: "main" } });
    const saved = await prisma.about.upsert({ where: { id: "main" }, create: { id: "main", ...parsed.data }, update: parsed.data });
    if (previous?.imagePublicId !== imagePublicId) await removeOldAsset(previous?.imagePublicId);
    return NextResponse.json(saved);
  } catch (error) { return handleError(error); }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json() as { url?: unknown; publicId?: unknown };
    if (!((body.url === null && body.publicId === null) || (typeof body.url === "string" && typeof body.publicId === "string"))) return NextResponse.json({ error: "Invalid About image" }, { status: 400 });
    if (typeof body.url === "string" && !validAboutAsset(body.url, body.publicId as string)) return NextResponse.json({ error: "About image must belong to the configured Cloudinary account and About folder" }, { status: 400 });
    const previous = await prisma.about.findUnique({ where: { id: "main" } });
    const saved = await prisma.about.upsert({ where: { id: "main" }, create: { id: "main", ...aboutDefaults, imageUrl: body.url as string | null, imagePublicId: body.publicId as string | null }, update: { imageUrl: body.url as string | null, imagePublicId: body.publicId as string | null } });
    if (previous?.imagePublicId !== body.publicId) await removeOldAsset(previous?.imagePublicId);
    return NextResponse.json(saved);
  } catch (error) { return handleError(error); }
}

export async function DELETE() {
  try {
    await requireAdmin();
    const current = await prisma.about.findUnique({ where: { id: "main" } });
    await prisma.about.deleteMany({ where: { id: "main" } });
    await removeOldAsset(current?.imagePublicId);
    return NextResponse.json({ success: true });
  } catch (error) { return handleError(error); }
}
