import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const portfolioInclude = {
  socialLinks: { orderBy: { sortOrder: "asc" as const } },
  skills: { orderBy: { sortOrder: "asc" as const } },
  projects: {
    where: { published: true },
    include: { images: { orderBy: { sortOrder: "asc" as const } } },
    orderBy: [{ featured: "desc" as const }, { sortOrder: "asc" as const }],
  },
  experiences: { where: { published: true }, orderBy: [{ sortOrder: "asc" as const }, { startDate: "desc" as const }] },
  certificates: { where: { published: true }, orderBy: [{ sortOrder: "asc" as const }, { issuedAt: "desc" as const }] },
};

export async function GET() {
  try {
    let profile = await prisma.profile.findFirst({ include: portfolioInclude });
    if (!profile) {
      await prisma.profile.create({ data: {} });
      profile = await prisma.profile.findFirst({ include: portfolioInclude });
    }
    const settings = await prisma.siteSettings.upsert({ where: { id: "main" }, create: {}, update: {} });
    return NextResponse.json({ profile, settings });
  } catch (error) {
    console.error("[portfolio] Database read failed", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Portfolio content is temporarily unavailable" }, { status: 503 });
  }
}
