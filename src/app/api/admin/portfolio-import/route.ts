import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const importSchema = z.object({ version: z.literal(1), profile: z.record(z.string(), z.unknown()).nullable(), about: z.record(z.string(), z.unknown()).nullable(), projects: z.array(z.record(z.string(), z.unknown())), skills: z.array(z.record(z.string(), z.unknown())), experiences: z.array(z.record(z.string(), z.unknown())), certificates: z.array(z.record(z.string(), z.unknown())), socialLinks: z.array(z.record(z.string(), z.unknown())), siteSettings: z.record(z.string(), z.unknown()).nullable() });

const countRecords = (data: z.infer<typeof importSchema>) => ({ profile: data.profile ? 1 : 0, about: data.about ? 1 : 0, projects: data.projects.length, projectImages: data.projects.reduce((n, p) => n + (Array.isArray(p.images) ? p.images.length : 0), 0), skills: data.skills.length, experiences: data.experiences.length, certificates: data.certificates.length, socialLinks: data.socialLinks.length, siteSettings: data.siteSettings ? 1 : 0 });

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = importSchema.safeParse(body.data ?? body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid portfolio export file", details: parsed.error.issues }, { status: 400 });
    const data = parsed.data;
    if (body.preview !== false) return NextResponse.json({ preview: true, counts: countRecords(data), message: "Preview only. Send {preview:false} to import; existing records will not be overwritten." });
    const result = await prisma.$transaction(async tx => {
      let profileId = typeof data.profile?.id === "string" ? data.profile.id : undefined;
      const profileFields = data.profile ? { name: data.profile.name, headline: data.profile.headline, bio: data.profile.bio, location: data.profile.location, email: data.profile.email, imageUrl: data.profile.imageUrl, imagePublicId: data.profile.imagePublicId, cvUrl: data.profile.cvUrl, cvPublicId: data.profile.cvPublicId } : {};
      const existingProfile = profileId ? await tx.profile.findUnique({ where: { id: profileId } }) : await tx.profile.findFirst();
      if (existingProfile) { profileId = existingProfile.id; } else if (data.profile) { profileId = (await tx.profile.create({ data: profileFields as never })).id; }
      if (!profileId) profileId = (await tx.profile.create({ data: {} })).id;
      const imported = { profile: existingProfile ? 0 : data.profile ? 1 : 0, about: 0, projects: 0, projectImages: 0, skills: 0, experiences: 0, certificates: 0, socialLinks: 0, siteSettings: 0 };
      if (data.about && !(await tx.about.findUnique({ where: { id: String(data.about.id ?? "main") } }))) { await tx.about.create({ data: data.about as never }); imported.about = 1; }
      for (const project of data.projects) { const id = String(project.id); if (await tx.project.findUnique({ where: { id } })) continue; const images = Array.isArray(project.images) ? project.images : []; const { images: _images, ...fields } = project; await tx.project.create({ data: { ...fields, profileId, images: { create: images as never[] } } as never }); imported.projects++; imported.projectImages += images.length; }
      for (const item of data.skills) { if (await tx.skill.findUnique({ where: { id: String(item.id) } })) continue; await tx.skill.create({ data: { ...item, profileId } as never }); imported.skills++; }
      for (const item of data.experiences) { if (await tx.experience.findUnique({ where: { id: String(item.id) } })) continue; await tx.experience.create({ data: { ...item, profileId } as never }); imported.experiences++; }
      for (const item of data.certificates) { if (await tx.certificate.findUnique({ where: { id: String(item.id) } })) continue; await tx.certificate.create({ data: { ...item, profileId } as never }); imported.certificates++; }
      for (const item of data.socialLinks) { if (await tx.socialLink.findUnique({ where: { id: String(item.id) } })) continue; await tx.socialLink.create({ data: { ...item, profileId } as never }); imported.socialLinks++; }
      if (data.siteSettings && !(await tx.siteSettings.findUnique({ where: { id: String(data.siteSettings.id ?? "main") } }))) { await tx.siteSettings.create({ data: data.siteSettings as never }); imported.siteSettings = 1; }
      return imported;
    });
    return NextResponse.json({ imported: result, message: "Import completed without overwriting existing records." });
  } catch (error) { return NextResponse.json({ error: error instanceof Error && error.message === "Unauthorized" ? "Authentication required" : "Portfolio import failed" }, { status: error instanceof Error && error.message === "Unauthorized" ? 401 : 500 }); }
}
