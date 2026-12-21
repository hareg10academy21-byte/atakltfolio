import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError } from "@/lib/http";
export async function GET() { try { await requireAdmin(); const [projects, skills, certificates, messages, unread, activities, profile] = await Promise.all([prisma.project.count(), prisma.skill.count(), prisma.certificate.count(), prisma.contactMessage.count(), prisma.contactMessage.count({ where: { isRead: false } }), prisma.activity.findMany({ orderBy: { createdAt: "desc" }, take: 8 }), prisma.profile.findFirst({ include: { socialLinks: true } })]); return NextResponse.json({ projects, skills, certificates, messages, unread, activities, profile }); } catch (e) { return handleError(e); } }
