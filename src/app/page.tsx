import { prisma } from "@/lib/prisma";
import Portfolio from "@/components/public/Portfolio";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  let portfolio = null;
  let about = null;
  try {
    portfolio = await prisma.profile.findFirst({ include: { socialLinks: { orderBy: { sortOrder: "asc" } }, skills: { orderBy: { sortOrder: "asc" } }, projects: { where: { published: true }, include: { images: { orderBy: { sortOrder: "asc" } } }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }] }, experiences: { where: { published: true }, orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }] }, certificates: { where: { published: true }, orderBy: [{ sortOrder: "asc" }, { issuedAt: "desc" }] } } });
  } catch { /* Show the truthful profile shell until PostgreSQL is configured. */ }
  try { about = await prisma.about.findFirst({ where: { id: "main", published: true } }); } catch { /* The existing public profile remains available before migrations are applied. */ }
  const safe = portfolio ? {
    name: portfolio.name,
    headline: portfolio.headline,
    bio: portfolio.bio,
    location: portfolio.location,
    email: portfolio.email,
    imageUrl: portfolio.imageUrl,
    cvUrl: portfolio.cvUrl,
    socialLinks: portfolio.socialLinks.map(({ id, label, url }) => ({ id, label, url })),
    skills: portfolio.skills.map(({ id, name, category }) => ({ id, name, category })),
    projects: portfolio.projects.map(project => ({
      id: project.id,
      title: project.title,
      summary: project.summary,
      description: project.description,
      category: project.category,
      status: project.status,
      technologies: project.technologies,
      githubUrl: project.githubUrl,
      liveUrl: project.liveUrl,
      imageUrl: project.imageUrl,
      featured: project.featured,
      images: project.images.map(({ id, url, alt }) => ({ id, url, alt })),
    })),
    experiences: portfolio.experiences.map(item => ({
      id: item.id,
      title: item.title,
      organization: item.organization,
      description: item.description,
      location: item.location,
      startDate: item.startDate.toISOString(),
      endDate: item.endDate?.toISOString() ?? null,
      current: item.current,
    })),
    certificates: portfolio.certificates.map(item => ({
      id: item.id,
      title: item.title,
      issuer: item.issuer,
      credentialUrl: item.credentialUrl,
      mediaUrl: item.mediaUrl,
      previewImageUrl: item.previewImageUrl,
      issuedAt: item.issuedAt?.toISOString() ?? null,
    })),
    about: about ? {
      sectionLabel: about.sectionLabel, sectionHeading: about.sectionHeading, shortIntroduction: about.shortIntroduction,
      biography: about.biography, additionalBiography: about.additionalBiography, professionalTitle: about.professionalTitle,
      education: about.education, institution: about.institution, location: about.location, interests: about.interests,
      highlights: about.highlights, careerGoals: about.careerGoals, personalInterests: about.personalInterests, imageUrl: about.imageUrl,
    } : null,
  } : null;
  return <Portfolio portfolio={safe} />;
}
