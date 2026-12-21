import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError } from "@/lib/http";
export async function GET(request: Request) { try { await requireAdmin(); const url = new URL(request.url); const query = url.searchParams.get("q")?.trim(); const unread = url.searchParams.get("unread"); return NextResponse.json(await prisma.contactMessage.findMany({ where: { ...(query ? { OR: [{ name: { contains: query, mode: "insensitive" as const } }, { email: { contains: query, mode: "insensitive" as const } }, { subject: { contains: query, mode: "insensitive" as const } }, { message: { contains: query, mode: "insensitive" as const } }] } : {}), ...(unread === "true" ? { isRead: false } : unread === "false" ? { isRead: true } : {}) }, orderBy: { createdAt: "desc" }, take: 200 })); } catch (e) { return handleError(e); } }
