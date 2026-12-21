"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowDownRight, ArrowUpRight, Award, Check, Download, ExternalLink, Facebook, FileText, Github, Globe, Instagram, Linkedin, Mail, Menu, Moon, Send, Sun, Twitter, X, Youtube } from "lucide-react";
import { useTheme } from "@/components/shared/ThemeProvider";

type Social = { id: string; label: string; url: string };
type About = { sectionLabel: string; sectionHeading: string; shortIntroduction: string; biography: string; additionalBiography: string | null; professionalTitle: string; education: string; institution: string; location: string; interests: string[]; highlights: string[]; careerGoals: string | null; personalInterests: string | null; imageUrl: string | null };
type Project = { id: string; title: string; summary: string; description: string; category: string; status: string; technologies: string[]; githubUrl: string | null; liveUrl: string | null; imageUrl: string | null; featured: boolean; images: { id: string; url: string; alt: string }[] };
type PortfolioData = { name: string; headline: string; bio: string; location: string; email: string | null; imageUrl: string | null; cvUrl: string | null; about: About | null; socialLinks: Social[]; skills: { id: string; name: string; category: string }[]; projects: Project[]; experiences: { id: string; title: string; organization: string; description: string; startDate: string; endDate: string | null; current: boolean }[]; certificates: { id: string; title: string; issuer: string; credentialUrl: string | null; mediaUrl: string | null; previewImageUrl: string | null; issuedAt: string | null }[] };

const fallback: PortfolioData = { name: "Haregeweyn Ataklt Reda", headline: "Software Engineer / Full-Stack Developer", bio: "Software Engineering student at Bahir Dar University, interested in full-stack development, AI, machine learning, and DevOps.", location: "Bahir Dar, Ethiopia", email: null, imageUrl: null, cvUrl: null, about: null, socialLinks: [], skills: [], projects: [], experiences: [], certificates: [] };
const navItems = ["About", "Skills", "Projects", "Experience", "Certificates", "Contact"];
const isPdf = (url: string) => url.includes("/raw/upload/") || /\.pdf(?:$|[?#])/i.test(url);

function SocialIcon({ label, size = 17 }: { label: string; size?: number }) {
  const key = label.toLowerCase();
  if (key.includes("github")) return <Github size={size}/>;
  if (key.includes("linkedin")) return <Linkedin size={size}/>;
  if (key.includes("facebook")) return <Facebook size={size}/>;
  if (key.includes("instagram")) return <Instagram size={size}/>;
  if (key === "x" || key.includes("twitter")) return <Twitter size={size}/>;
  if (key.includes("youtube")) return <Youtube size={size}/>;
  if (key.includes("website")) return <Globe size={size}/>;
  return <ArrowUpRight size={size}/>;
}

function ProjectVisual({ project, priority = false }: { project: Project; priority?: boolean }) {
  const image = project.imageUrl || project.images[0]?.url;
  return <div className={`project-visual${image ? " has-image" : ""}`}>
    {image ? <Image src={image} alt={project.images[0]?.alt || project.title} fill sizes="(max-width: 740px) 100vw, (max-width: 1100px) 50vw, 600px" priority={priority} /> : <div className="project-visual-placeholder"><span>{project.title.slice(0, 2).toUpperCase()}</span><small>{project.category}</small></div>}
    <span className="project-visual-mark"><ArrowUpRight size={19}/></span>
  </div>;
}

export default function Portfolio({ portfolio }: { portfolio: PortfolioData | null }) {
  const p = portfolio ?? fallback;
  const about = p.about;
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [category, setCategory] = useState("All work");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [portraitUnavailable, setPortraitUnavailable] = useState(false);
  const dialogTrigger = useRef<HTMLElement | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [cvDownloading, setCvDownloading] = useState(false);
  const [cvDownloadError, setCvDownloadError] = useState("");
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  const categories = useMemo(() => ["All work", ...Array.from(new Set(p.projects.map(project => project.category).filter(Boolean)))], [p.projects]);
  const shownProjects = useMemo(() => category === "All work" ? p.projects : p.projects.filter(project => project.category === category), [category, p.projects]);
  const featured = category === "All work" ? (p.projects.find(project => project.featured) ?? p.projects[0]) : null;
  const gridProjects = featured ? shownProjects.filter(project => project.id !== featured.id) : shownProjects;
  const skillGroups = Object.entries(p.skills.reduce<Record<string, string[]>>((groups, skill) => { (groups[skill.category] ??= []).push(skill.name); return groups; }, {}));
  const displayedSkills = skillGroups.length ? skillGroups : [["Areas of interest", about?.interests ?? ["Full-Stack Development", "Software Engineering", "Artificial Intelligence", "Machine Learning", "DevOps"]]] as [string, string[]][];

  useEffect(() => {
    const targets = navItems.map(item => document.getElementById(item.toLowerCase())).filter((element): element is HTMLElement => Boolean(element));
    const observer = new IntersectionObserver(entries => { const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]; if (visible) setActiveSection(visible.target.id); }, { rootMargin: "-24% 0px -58% 0px", threshold: [0, .15, .4, .7] });
    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const focusable = () => Array.from(document.querySelectorAll<HTMLElement>(".project-dialog button:not(:disabled),.project-dialog a[href]"));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProject(null);
      if (event.key === "Tab") { const items = focusable(); const first = items[0]; const last = items[items.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }
    };
    window.setTimeout(() => document.querySelector<HTMLElement>(".project-dialog .dialog-close")?.focus(), 0);
    document.addEventListener("keydown", onKey);
    document.body.classList.add("dialog-open");
    return () => { document.removeEventListener("keydown", onKey); document.body.classList.remove("dialog-open"); if (dialogTrigger.current?.isConnected) dialogTrigger.current.focus(); };
  }, [selectedProject]);

  async function contact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setSending(true); setNotice("");
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), subject: form.get("subject"), message: form.get("message"), website: form.get("website") }) });
      if (!response.ok) throw new Error(response.status === 400 ? "Please check the form fields and try again." : response.status === 429 ? "Too many messages were sent recently. Please wait a moment and try again." : "Your message could not be sent right now. Please try again later.");
      setNotice("Thanks for reaching out. Your message has been sent."); formElement.reset();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not send the message. Please try again later."); }
    finally { setSending(false); }
  }

  async function downloadCv() {
    if (cvDownloading) return;
    setCvDownloading(true); setCvDownloadError("");
    try {
      const response = await fetch("/api/profile/cv/view", { cache: "no-store" });
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) throw new Error("CV is unavailable");
      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = fileUrl; link.download = "Haregeweyn-Ataklt-Reda-CV.pdf"; link.style.display = "none";
      document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch { setCvDownloadError("Could not download the CV right now. Please try again."); }
    finally { setCvDownloading(false); }
  }

  const scrollLink = (id: string, label = id) => <a key={id} href={id === "top" ? "#top" : `#${id}`} onClick={() => setMenuOpen(false)}>{label}</a>;
  const viewCv = <a className="button button-secondary" href="/api/profile/cv/view" target="_blank" rel="noreferrer"><FileText size={17}/>View CV</a>;
  const downloadCvButton = <button className="button button-primary" type="button" onClick={() => void downloadCv()} disabled={cvDownloading}>{cvDownloading ? "Preparing CV…" : <>Download CV <Download size={17}/></>}</button>;

  return <div className="site-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <a className="site-brand" href="#top" aria-label={`${p.name}, home`}><span className="brand-monogram">HA<span>/</span></span><span className="brand-name">{p.name}</span></a>
      <nav className={menuOpen ? "site-nav is-open" : "site-nav"} aria-label="Main navigation">{navItems.map(item => <a key={item} href={`#${item.toLowerCase()}`} aria-current={activeSection === item.toLowerCase() ? "location" : undefined} onClick={() => setMenuOpen(false)}>{item}</a>)}</nav>
      <div className="site-header-actions"><button type="button" className="theme-toggle" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggleTheme}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button><button type="button" className="mobile-menu-button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button></div>
    </header>

    <main id="main-content">
      <section id="top" className="hero-section">
        <div className="hero-grid-texture" aria-hidden="true"/>
        <div className="hero-content">
          <p className="hero-intro">Hello, I’m</p>
          <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .55 }}>{p.name}</motion.h1>
          <h2>{p.headline}</h2>
          <p className="hero-summary">{p.bio}</p>
          <div className="hero-cta"><a className="button button-primary" href="#projects">Explore my work <ArrowDownRight size={17}/></a><a className="button button-quiet" href="#contact">Contact me <ArrowUpRight size={16}/></a></div>
          {p.socialLinks.some(link => /github|linkedin/i.test(link.label)) && <div className="hero-social-links">{p.socialLinks.filter(link => /github|linkedin/i.test(link.label)).map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer"><SocialIcon label={link.label}/>{link.label}<ArrowUpRight size={13}/></a>)}</div>}
          {p.cvUrl && <div className="hero-cv-actions">{viewCv}{downloadCvButton}</div>}
          {cvDownloadError && <p className="inline-error" role="alert">{cvDownloadError}</p>}
        </div>
        <div className="hero-portrait-wrap">
          <div className="portrait-frame">{p.imageUrl && !portraitUnavailable ? <Image src={p.imageUrl} alt={`${p.name} portrait`} fill priority unoptimized sizes="(max-width: 760px) 80vw, 38vw" className="hero-portrait" onError={() => setPortraitUnavailable(true)}/> : <div className="portrait-placeholder"><span>HA<span>/</span></span><small>SOFTWARE ENGINEER</small></div>}</div>
        </div>
        <a className="hero-scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={15}/></a>
      </section>

      <section id="about" className="content-section about-section">
        <div className="about-layout"><div className="about-lead-column"><h2>{about?.sectionHeading || <>Curious about the <em>why</em> behind every build.</>}</h2>{about?.shortIntroduction && <p className="about-short-intro">{about.shortIntroduction}</p>}{about?.imageUrl && <Image className="about-image" src={about.imageUrl} alt={`${p.name} — about`} width={700} height={500} sizes="(max-width: 760px) 100vw, 42vw"/>}</div>
          <div className="about-copy">{(about?.biography || p.bio).split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}{about?.additionalBiography && <p>{about.additionalBiography}</p>}
            {about && <div className="about-facts">{[[about.professionalTitle, "ROLE"], [about.education, "EDUCATION"], [about.institution, "INSTITUTION"], [about.location, "LOCATION"]].filter(([value]) => Boolean(value)).map(([value, label]) => <div className="about-fact" key={label}><small>{label}</small><span>{value}</span></div>)}</div>}
            {about?.interests.length ? <div className="about-interest-list"><h3>Areas of interest</h3><div>{about.interests.map(item => <span key={item}>{item}</span>)}</div></div> : null}
            {about?.highlights.length ? <ul className="about-highlights">{about.highlights.map(item => <li key={item}><Check size={15}/>{item}</li>)}</ul> : null}
            {about?.careerGoals && <p>{about.careerGoals}</p>}{about?.personalInterests && <p>{about.personalInterests}</p>}
          </div>
        </div>
      </section>

      <section id="skills" className="content-section skills-section">
        <div className="section-intro-grid"><h2>Ideas into <em>systems.</em></h2><p>Technologies and subjects I use, explore, and continue to develop through practical work.</p></div>
        <div className="skill-card-grid">{displayedSkills.map(([group, skills], index) => <article className="skill-card" key={group}><div className="skill-card-top"><span>0{index + 1}</span><ArrowUpRight size={16}/></div><h3>{group}</h3><ul>{skills.map(skill => <li key={skill}>{skill}</li>)}</ul></article>)}</div>
      </section>

      <section id="projects" className="content-section projects-section">
        <div className="section-intro-grid"><h2>Work with a <em>purpose.</em></h2><p>A selection of things I’ve been building and learning from. Open a project to see more detail.</p></div>
        {categories.length > 1 && <div className="project-filter" role="group" aria-label="Filter projects by category">{categories.map(value => <button type="button" key={value} className={category === value ? "active" : ""} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>)}</div>}
        {featured && <button type="button" className="featured-project" onClick={event => { dialogTrigger.current = event.currentTarget; setSelectedProject(featured); }}><ProjectVisual project={featured} priority/><span className="featured-project-copy"><span className="featured-label"><span>FEATURED PROJECT</span><span>{featured.category}</span></span><strong>{featured.title}</strong><span className="featured-summary">{featured.summary}</span><span className="featured-link">Explore project <ArrowUpRight size={16}/></span></span></button>}
        {gridProjects.length ? <div className="project-card-grid">{gridProjects.map((project, index) => <motion.article className="project-card" key={project.id} initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: reduceMotion ? 0 : .35, delay: reduceMotion ? 0 : (index % 3) * .05 }}><button type="button" className="project-card-open" onClick={event => { dialogTrigger.current = event.currentTarget; setSelectedProject(project); }} aria-label={`View details for ${project.title}`}><ProjectVisual project={project}/><span className="project-card-meta"><span>{project.category}</span><span>{project.status}</span></span><strong>{project.title}</strong><span className="project-card-summary">{project.summary}</span></button><div className="project-tags">{project.technologies.slice(0, 5).map(technology => <span key={technology}>{technology}</span>)}</div><div className="project-card-links">{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer"><Github size={15}/> Source</a>}{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={14}/></a>}</div></motion.article>)}</div> : !featured ? <p className="empty-state">Project details will appear here when added in the portfolio dashboard.</p> : null}
      </section>

      <section id="experience" className="content-section experience-section">
        <div className="section-intro-grid"><h2>Learning through <em>practice.</em></h2><p>Education and experience entries shared through the portfolio.</p></div>
        {p.experiences.length ? <div className="experience-list">{p.experiences.map(item => <article className="experience-row" key={item.id}><div className="experience-date">{new Date(item.startDate).getFullYear()} <span>—</span> {item.current ? "Present" : item.endDate ? new Date(item.endDate).getFullYear() : ""}</div><div className="experience-detail"><h3>{item.title}</h3><span className="experience-org">{item.organization}</span><p>{item.description}</p></div><ArrowUpRight className="experience-arrow" size={18}/></article>)}</div> : <p className="empty-state">No experience has been added yet.</p>}
      </section>

      <section id="certificates" className="content-section certificates-section">
        <div className="section-intro-grid"><h2>Keep on <em>learning.</em></h2><p>Training and certificates recorded in my portfolio.</p></div>
        {p.certificates.length ? <div className="certificate-grid">{p.certificates.map(certificate => { const imageUrl = certificate.previewImageUrl || (certificate.mediaUrl && !isPdf(certificate.mediaUrl) ? certificate.mediaUrl : null); return <article className="certificate-card" key={certificate.id}>{imageUrl ? <a className="certificate-thumb" href={imageUrl} target="_blank" rel="noreferrer" aria-label={`View image for ${certificate.title}`}><Image src={imageUrl} alt={`${certificate.title} certificate`} fill sizes="(max-width: 700px) 100vw, 32vw"/></a> : <div className="certificate-thumb certificate-placeholder"><Award size={29}/></div>}<div className="certificate-copy"><div className="certificate-date">{certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString(undefined, { year: "numeric", month: "short" }) : "CERTIFICATE"}</div><h3>{certificate.title}</h3><p>{certificate.issuer}</p><div className="certificate-actions">{certificate.mediaUrl && isPdf(certificate.mediaUrl) && <a href={`/api/certificates/${encodeURIComponent(certificate.id)}/view`} target="_blank" rel="noreferrer">View certificate <ArrowUpRight size={15}/></a>}{certificate.credentialUrl && <a href={certificate.credentialUrl} target="_blank" rel="noreferrer">Verify <ExternalLink size={14}/></a>}</div></div></article>; })}</div> : <p className="empty-state">Certificates will appear here when added to the portfolio.</p>}
      </section>

      <section id="contact" className="content-section contact-section">
        <div className="contact-layout"><div className="contact-copy"><h2>Have an idea?<br/><em>Let’s talk.</em></h2><p>Open to internship opportunities, collaborative builds, and conversations about software engineering and AI.</p><div className="contact-links">{p.email && <a href={`mailto:${p.email}`}><Mail size={17}/>{p.email}</a>}{p.socialLinks.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer"><SocialIcon label={link.label}/>{link.label}<ArrowUpRight size={13}/></a>)}</div></div>
          <form className="contact-form" onSubmit={contact}><div className="contact-form-heading"><p>Tell me a little about what you have in mind.</p></div><div className="contact-input-grid"><label>Name<input name="name" required maxLength={160} placeholder="Your name"/></label><label>Email<input name="email" required type="email" maxLength={320} placeholder="you@example.com"/></label><label className="contact-wide">Subject<input name="subject" required maxLength={240} placeholder="What would you like to discuss?"/></label><label className="contact-wide">Message<textarea name="message" required minLength={10} maxLength={5000} placeholder="A few lines about the context…"/></label></div><div className="honeypot" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off"/></div><div className="contact-submit-row"><button className="button button-primary" disabled={sending}>{sending ? "Sending…" : <>Send message <Send size={16}/></>}</button>{notice && <p className="form-notice" role="status">{notice}</p>}</div></form>
        </div>
      </section>
    </main>

    <footer className="site-footer"><a className="footer-brand" href="#top">HA<span>/</span></a><span>© {new Date().getFullYear()} {p.name}</span><div className="footer-socials">{p.socialLinks.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer" aria-label={link.label}><SocialIcon label={link.label}/></a>)}</div><nav aria-label="Footer navigation">{navItems.map(item => scrollLink(item.toLowerCase(), item))}</nav><a className="back-to-top" href="#top">Back to top <ArrowUpRight size={14}/></a></footer>

    <AnimatePresence>{selectedProject && <motion.div className="project-dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={event => { if (event.target === event.currentTarget) setSelectedProject(null); }}><motion.section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" aria-describedby="project-dialog-summary" initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}><button className="dialog-close" type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)}><X size={19}/></button><ProjectVisual project={selectedProject}/><div className="dialog-content"><div className="project-card-meta"><span>{selectedProject.category}</span><span>{selectedProject.status}</span></div><h2 id="project-dialog-title">{selectedProject.title}</h2><p id="project-dialog-summary">{selectedProject.description}</p><div className="project-tags">{selectedProject.technologies.map(technology => <span key={technology}>{technology}</span>)}</div><div className="project-card-links">{selectedProject.githubUrl && <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer"><Github size={15}/> Source</a>}{selectedProject.liveUrl && <a href={selectedProject.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={14}/></a>}</div></div></motion.section></motion.div>}</AnimatePresence>
  </div>;
}
