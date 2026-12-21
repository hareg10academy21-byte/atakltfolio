import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { certificateSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
export async function GET() { try { await requireAdmin(); return NextResponse.json(await prisma.certificate.findMany({ orderBy: [{ sortOrder: "asc" }, { issuedAt: "desc" }] })); } catch (e) { return handleError(e); } }
export async function POST(request: Request) { try { await requireAdmin(); const parsed = certificateSchema.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "Invalid certificate" }, { status: 400 }); const profile = await prisma.profile.findFirst() ?? await prisma.profile.create({ data: {} }); return NextResponse.json(await prisma.certificate.create({ data: { ...parsed.data, profileId: profile.id } }), { status: 201 }); } catch (e) { return handleError(e); } }
