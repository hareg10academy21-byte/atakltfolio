import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError } from "@/lib/http";
import { aboutDefaults } from "@/lib/about-defaults";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json(await prisma.about.upsert({ where: { id: "main" }, create: { id: "main", ...aboutDefaults }, update: {} }));
  } catch (error) { return handleError(error); }
}
