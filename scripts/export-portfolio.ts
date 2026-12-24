import { writeFile } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const profile = await prisma.profile.findFirst({ include: { projects: { include: { images: true }, orderBy: { sortOrder: "asc" } }, skills: { orderBy: { sortOrder: "asc" } }, experiences: { orderBy: { sortOrder: "asc" } }, certificates: { orderBy: { sortOrder: "asc" } }, socialLinks: { orderBy: { sortOrder: "asc" } } } });
  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: profile ? { ...profile, projects: undefined, skills: undefined, experiences: undefined, certificates: undefined, socialLinks: undefined } : null,
    about: await prisma.about.findUnique({ where: { id: "main" } }),
    projects: profile?.projects ?? [],
    skills: profile?.skills ?? [],
    experiences: profile?.experiences ?? [],
    certificates: profile?.certificates ?? [],
    socialLinks: profile?.socialLinks ?? [],
    siteSettings: await prisma.siteSettings.findUnique({ where: { id: "main" } }),
  };
  const output = process.env.PORTFOLIO_EXPORT_FILE || `portfolio-export-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  await writeFile(output, JSON.stringify(backup, null, 2), "utf8");
  console.log(`Portfolio export written to ${output}`);
  console.log(JSON.stringify({ profile: backup.profile ? 1 : 0, about: backup.about ? 1 : 0, projects: backup.projects.length, projectImages: backup.projects.reduce((n, p) => n + p.images.length, 0), skills: backup.skills.length, experiences: backup.experiences.length, certificates: backup.certificates.length, socialLinks: backup.socialLinks.length, siteSettings: backup.siteSettings ? 1 : 0 }));
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
