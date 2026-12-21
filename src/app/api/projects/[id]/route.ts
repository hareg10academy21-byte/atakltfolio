import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { projectSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };
const ownedMediaId = (id: string | null) => id && /^portfolio\/projects\/[A-Za-z0-9_/-]+$/.test(id);

export async function PUT(request: Request, context: Context) {
  try {
    await requireAdmin();
    const parsed = projectSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({
      error: "Invalid project details",
      details: parsed.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })),
    }, { status: 400 });
    const { id } = await context.params;
    const previous = await prisma.project.findUnique({ where: { id }, select: { imagePublicId: true } });
    if (!previous) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    const updated = await prisma.project.update({ where: { id }, data: parsed.data });
    await prisma.activity.create({ data: { action: "Updated project", entity: updated.title, entityId: id } });
    let mediaCleanupRequired = false;
    if (previous.imagePublicId && previous.imagePublicId !== updated.imagePublicId && ownedMediaId(previous.imagePublicId) && isCloudinaryConfigured()) {
      try { await cloudinary.uploader.destroy(previous.imagePublicId, { resource_type: "image" }); }
      catch { mediaCleanupRequired = true; }
    }
    return NextResponse.json({ ...updated, mediaCleanupRequired });
  } catch (error) { return handleError(error); }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const project = await prisma.project.findUnique({ where: { id }, include: { images: { select: { publicId: true } } } });
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    await prisma.project.delete({ where: { id } });
    await prisma.activity.create({ data: { action: "Deleted project", entity: project.title } });
    const mediaIds = [project.imagePublicId, ...project.images.map(image => image.publicId)].filter((value): value is string => Boolean(value && ownedMediaId(value)));
    let mediaCleanupRequired = false;
    if (isCloudinaryConfigured() && mediaIds.length) {
      const results = await Promise.allSettled(mediaIds.map(publicId => cloudinary.uploader.destroy(publicId, { resource_type: "image" })));
      mediaCleanupRequired = results.some(result => result.status === "rejected");
    }
    return NextResponse.json({ success: true, mediaCleanupRequired });
  } catch (error) { return handleError(error); }
}
