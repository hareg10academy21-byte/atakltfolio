import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { experienceSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
export async function GET() { try { await requireAdmin(); return NextResponse.json(await prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }] })); } catch (e) { return handleError(e); } }
export async function POST(request: Request) { try { await requireAdmin(); const parsed = experienceSchema.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid experience" }, { status: 400 }); const profile = await prisma.profile.findFirst() ?? await prisma.profile.create({ data: {} }); return NextResponse.json(await prisma.experience.create({ data: { ...parsed.data, profileId: profile.id } }), { status: 201 }); } catch (e) { return handleError(e); } }
