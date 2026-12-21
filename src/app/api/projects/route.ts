import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { projectSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
export async function GET() { try { await requireAdmin(); return NextResponse.json(await prisma.project.findMany({ include: { images: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] })); } catch (e) { return handleError(e); } }
export async function POST(request: Request) { try { await requireAdmin(); const body = projectSchema.safeParse(await request.json()); if (!body.success) return NextResponse.json({ error: "Invalid project details", details: body.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) }, { status: 400 }); const profile = await prisma.profile.findFirst() ?? await prisma.profile.create({ data: {} }); const project = await prisma.project.create({ data: { ...body.data, profileId: profile.id } }); await prisma.activity.create({ data: { action: "Created project", entity: project.title, entityId: project.id } }); return NextResponse.json(project, { status: 201 }); } catch (e) { return handleError(e); } }
