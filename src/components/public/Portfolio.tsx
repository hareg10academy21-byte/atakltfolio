"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Award, Blocks, BookOpen, BrainCircuit, BriefcaseBusiness, ChartNoAxesCombined, Cloud, Code2, Download, ExternalLink, Facebook, FileText, Github, Globe, GraduationCap, Instagram, Layers3, Linkedin, MapPin, Mail, Menu, Moon, Rocket, Route, Send, Sparkles, Sun, Target, Twitter, X, Youtube } from "lucide-react";
import { useTheme } from "@/components/shared/ThemeProvider";

type Social = { id: string; label: string; url: string };
type About = { sectionLabel: string; sectionHeading: string; shortIntroduction: string; biography: string; additionalBiography: string | null; professionalTitle: string; education: string; institution: string; location: string; interests: string[]; highlights: string[]; careerGoals: string | null; personalInterests: string | null; imageUrl: string | null };
type Project = { id: string; title: string; summary: string; description: string; category: string; status: string; technologies: string[]; githubUrl: string | null; liveUrl: string | null; imageUrl: string | null; featured: boolean; images: { id: string; url: string; alt: string }[] };
type PortfolioData = { name: string; headline: string; bio: string; location: string; email: string | null; imageUrl: string | null; cvUrl: string | null; about: About | null; socialLinks: Social[]; skills: { id: string; name: string; category: string }[]; projects: Project[]; experiences: { id: string; title: string; organization: string; description: string; location?: string | null; startDate: string; endDate: string | null; current: boolean }[]; certificates: { id: string; title: string; issuer: string; credentialUrl: string | null; mediaUrl: string | null; previewImageUrl: string | null; issuedAt: string | null }[] };

const fallback: PortfolioData = { name: "Haregeweyn Ataklt Reda", headline: "Software Engineer / Full-Stack Developer", bio: "Software Engineering student at Bahir Dar University, interested in full-stack development, AI, machine learning, and DevOps.", location: "Bahir Dar, Ethiopia", email: null, imageUrl: null, cvUrl: null, about: null, socialLinks: [], skills: [], projects: [], experiences: [], certificates: [] };
const navItems = ["About", "Skills", "Projects", "Experience", "Certificates", "Contact"];
const professionalTitles = ["Full-Stack Developer", "AI & Machine Learning Enthusiast", "Software Engineering Student"];
const technologyShowcase = ["HTML", "CSS", "TypeScript", "JavaScript", "React", "Node.js", "Next.js", "Express.js", "Prisma", "PostgreSQL", "Git", "Vercel", "Render", "Backblaze", "Sentry", "Docker", "Cloudinary", "Java", "Python", "C++", "PHP", "REST API", "Machine Learning", "Deep Learning"];
const skillCategoryContent: Record<string, { description: string; skills: string[] }> = {
  "AI & Machine Learning": { description: "I explore artificial intelligence and machine learning to analyze data, build predictive models, and develop intelligent applications.", skills: ["Python", "Machine Learning", "Deep Learning", "Scikit-learn", "Natural Language Processing (NLP)", "Predictive Modeling", "Generative AI", "Retrieval-Augmented Generation (RAG)"] },
  "Full-Stack Development": { description: "I build responsive web applications and develop both frontend interfaces and backend services, connecting them to databases and APIs.", skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Express.js", "REST API Development", "Prisma", "PostgreSQL", "MongoDB"] },
  "Data Science & Analytics": { description: "I work with data to explore patterns, perform analysis, evaluate results, and communicate useful insights.", skills: ["Python", "Pandas", "NumPy", "SQL", "Exploratory Data Analysis (EDA)", "Statistical Analysis", "Data Visualization", "Time-Series Analysis"] },
  "DevOps & Cloud": { description: "I explore tools and workflows for deploying, managing, monitoring, and maintaining reliable applications.", skills: ["Docker", "Git", "GitHub", "Vercel", "Render", "Backblaze", "Cloudinary", "Sentry", "MLflow", "DVC"] },
  "Development Tools": { description: "I use development tools to write, organize, debug, test, and collaborate on software projects.", skills: ["Visual Studio Code", "Git", "GitHub", "Jupyter Notebook", "Vitest", "Postman"] },
  "Software Engineering": { description: "I apply software engineering principles to design, develop, organize, and maintain practical software applications.", skills: ["Object-Oriented Programming", "Database Design", "Software Architecture Fundamentals", "Frontend Development", "Backend Development", "API Integration", "Debugging", "Testing", "Problem Solving"] },
};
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

const skillCategoryDefinitions = [
  { name: "AI & Machine Learning", icon: BrainCircuit, match: /\bai\b|machine.?learning|\bml\b|artificial|python|scikit|predictive|nlp|language model|generative|\brag\b/i },
  { name: "Full-Stack Development", icon: Layers3, match: /full.?stack|frontend|front.?end|backend|back.?end|web development|react|next\.js|javascript|typescript|node\.js|express|rest api|postgres|mongo|prisma/i },
  { name: "Data Science & Analytics", icon: ChartNoAxesCombined, match: /data science|analytics|pandas|numpy|\bsql\b|exploratory|statistic|time.?series|visuali[sz]ation/i },
  { name: "DevOps & Cloud", icon: Cloud, match: /devops|cloud|docker|dvc|mlflow|vercel|render|cloudinary|backblaze|deployment/i },
  { name: "Development Tools", icon: Code2, match: /development tools|tooling|git|github|vs.?code|jupyter|vitest|terminal|editor/i },
  { name: "Software Engineering", icon: Blocks, match: /software engineering|engineering|database design|application monitoring|api development|architecture|testing/i },
] as const;

function categoryForSkill(skill: { name: string; category: string }) {
  const savedCategory = skillCategoryDefinitions.find(category => category.match.test(skill.category));
  if (savedCategory) return savedCategory.name;
  return skillCategoryDefinitions.find(category => category.match.test(skill.name))?.name ?? "Software Engineering";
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
  const [expandedExperienceId, setExpandedExperienceId] = useState<string | null>(null);
  const [projectSlide, setProjectSlide] = useState(0);
  const [projectHovered, setProjectHovered] = useState(false);
  const projectTouchStart = useRef<number | null>(null);
  const [aboutCarouselPaused, setAboutCarouselPaused] = useState(false);
  const [skillsShowcasePaused, setSkillsShowcasePaused] = useState(false);
  const skillsShowcaseRef = useRef<HTMLDivElement | null>(null);
  const aboutCarouselRef = useRef<HTMLDivElement | null>(null);
  const [skillCategory, setSkillCategory] = useState<string>(skillCategoryDefinitions[0].name);
  const [portraitUnavailable, setPortraitUnavailable] = useState(false);
  const dialogTrigger = useRef<HTMLElement | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [cvDownloading, setCvDownloading] = useState(false);
  const [cvDownloadError, setCvDownloadError] = useState("");
  const [professionalTitleIndex, setProfessionalTitleIndex] = useState(0);
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const titleTimer = window.setInterval(() => setProfessionalTitleIndex(index => (index + 1) % professionalTitles.length), 3600);
    return () => window.clearInterval(titleTimer);
  }, [reduceMotion]);

  const categories = useMemo(() => ["All work", ...Array.from(new Set(p.projects.map(project => project.category).filter(Boolean)))], [p.projects]);
  const shownProjects = useMemo(() => category === "All work" ? p.projects : p.projects.filter(project => project.category === category), [category, p.projects]);
  const carouselProjects = shownProjects;
  const activeProject = carouselProjects[projectSlide % Math.max(carouselProjects.length, 1)] ?? null;
  const skillsForOrbit = p.skills.length ? p.skills : (about?.interests ?? []).map((name, index) => ({ id: `interest-${index}`, name, category: "Areas of interest" }));
  const orbitCategories = skillCategoryDefinitions.map(category => ({ ...category, skills: skillsForOrbit.filter(skill => categoryForSkill(skill) === category.name) }));
  const selectedCategory = orbitCategories.find(category => category.name === skillCategory) ?? orbitCategories[0];
  const aboutPages = [
    { id: "role", title: "MY ROLE", icon: BriefcaseBusiness, content: about?.shortIntroduction || about?.professionalTitle || "Software Engineering student and aspiring Full-Stack Developer with an interest in AI and Machine Learning.", detail: about?.professionalTitle || p.headline },
    { id: "education", title: "EDUCATION", icon: GraduationCap, content: [about?.education || "B.Sc. in Software Engineering", about?.institution || "Bahir Dar University", "Fourth-year student."].join("\n"), detail: "" },
    { id: "location", title: "LOCATION", icon: MapPin, content: about?.location || p.location, detail: "Current location listed in the portfolio profile." },
    { id: "interest", title: "AREAS OF INTEREST", icon: Sparkles, content: about?.interests.length ? about.interests.join("\n") : "Full-Stack Development\nAI & Machine Learning\nData Science\nDevOps & Cloud Computing", detail: "" },
    { id: "strengths", title: "KEY STRENGTHS", icon: Target, content: about?.highlights.length ? about.highlights.join("\n") : "Problem Solving\nAnalytical Thinking\nTeamwork\nSoftware Development\nContinuous Learning", detail: "" },
    { id: "goals", title: "CAREER GOALS", icon: Route, content: about?.careerGoals || "To grow as a skilled Software Engineer and AI/ML Engineer, contribute to meaningful projects, and build reliable technology solutions that solve real-world problems.", detail: "" },
    { id: "journey", title: "MY JOURNEY", icon: BookOpen, content: about?.biography || p.bio || "My journey is built on continuous learning, practical projects, collaboration, and exploring new technologies. I enjoy turning ideas into useful software solutions and improving my skills through hands-on experience.", detail: "" },
  ];

  useEffect(() => {
    setProjectSlide(0);
  }, [category]);

  useEffect(() => {
    if (expandedExperienceId === null && p.experiences.length) setExpandedExperienceId(p.experiences[0].id);
  }, [expandedExperienceId, p.experiences]);

  useEffect(() => {
    if (reduceMotion || projectHovered || carouselProjects.length < 2) return;
    const timer = window.setInterval(() => setProjectSlide(index => (index + 1) % carouselProjects.length), 5600);
    return () => window.clearInterval(timer);
  }, [carouselProjects.length, projectHovered, reduceMotion]);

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

  useEffect(() => {
    if (reduceMotion || aboutCarouselPaused) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const viewport = aboutCarouselRef.current;
      if (viewport) {
        viewport.scrollLeft += (now - last) * 0.07;
        if (viewport.scrollLeft >= viewport.scrollWidth / 2) viewport.scrollLeft -= viewport.scrollWidth / 2;
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [aboutCarouselPaused, reduceMotion]);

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
      const response = await fetch("/api/profile/cv/download", { cache: "no-store" });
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
  const downloadCvButton = <button className="button button-primary" type="button" onClick={() => void downloadCv()} disabled={cvDownloading}>{cvDownloading ? "Preparing CV…" : <><Download size={17}/>Download CV</>}</button>;

  return <div className="site-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <div className="site-header-inner">
        <a className="site-brand" href="#top" aria-label={`${p.name}, home`}><span className="brand-monogram">HA<span>/</span></span><span className="brand-name">{p.name}</span></a>
        <nav className={menuOpen ? "site-nav is-open" : "site-nav"} aria-label="Main navigation">{navItems.map(item => <a key={item} href={`#${item.toLowerCase()}`} aria-current={activeSection === item.toLowerCase() ? "location" : undefined} onClick={() => setMenuOpen(false)}>{item}</a>)}</nav>
        <div className="site-header-actions"><button type="button" className="theme-toggle" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggleTheme}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button><button type="button" className="mobile-menu-button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button></div>
      </div>
    </header>

    <main id="main-content">
      <section id="top" className="hero-section">
        <div className="hero-grid-texture" aria-hidden="true"/>
        <div className="hero-ambient" aria-hidden="true">
          <span className="hero-glow hero-glow-blue"/><span className="hero-glow hero-glow-cyan"/><span className="hero-orb"/>
          <span className="hero-orbit hero-orbit-one"><i/><i/></span><span className="hero-orbit hero-orbit-two"><i/><i/></span>
          <span className="hero-star hero-star-one"/><span className="hero-star hero-star-two"/><span className="hero-star hero-star-three"/><span className="hero-star hero-star-four"/>
          <span className="hero-glass-panel hero-glass-panel-one"/><span className="hero-glass-panel hero-glass-panel-two"/>
          <div className="hero-cube hero-cube-one"><i className="cube-face cube-front"/><i className="cube-face cube-back"/><i className="cube-face cube-left"/><i className="cube-face cube-right"/><i className="cube-face cube-top"/><i className="cube-face cube-bottom"/></div>
          <div className="hero-cube hero-cube-two"><i className="cube-face cube-front"/><i className="cube-face cube-back"/><i className="cube-face cube-left"/><i className="cube-face cube-right"/><i className="cube-face cube-top"/><i className="cube-face cube-bottom"/></div>
          <div className="hero-cube hero-cube-three"><i className="cube-face cube-front"/><i className="cube-face cube-back"/><i className="cube-face cube-left"/><i className="cube-face cube-right"/><i className="cube-face cube-top"/><i className="cube-face cube-bottom"/></div>
        </div>
        <div className="hero-content">
          <p className="hero-intro">Hello, I&apos;m</p>
          <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .55 }}>{p.name}</motion.h1>
          <h2 className="hero-professional-title"><AnimatePresence mode="wait" initial={false}><motion.span key={professionalTitleIndex} className={`hero-title-tone-${professionalTitleIndex}`} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -10 }} transition={{ duration: reduceMotion ? 0 : .6, ease: "easeOut" }}>{professionalTitles[professionalTitleIndex]}</motion.span></AnimatePresence></h2>
          <p className="hero-location"><MapPin size={15}/>{p.location}</p>
          <div className="hero-cta hero-action-group"><a className="button button-primary" href="#projects"><Rocket size={16}/>Explore my work</a>{p.cvUrl && <>{viewCv}{downloadCvButton}</>}</div>
          {cvDownloadError && <p className="inline-error" role="alert">{cvDownloadError}</p>}
        </div>
        <div className="hero-portrait-wrap">
          <div className={`portrait-frame${p.imageUrl && !portraitUnavailable ? " has-portrait" : ""}`}>{p.imageUrl && !portraitUnavailable ? <Image src={p.imageUrl} alt={`${p.name} portrait`} fill priority unoptimized sizes="(max-width: 760px) 80vw, 38vw" className="hero-portrait" onError={() => setPortraitUnavailable(true)}/> : <div className="portrait-placeholder"><span>HA<span>/</span></span><small>SOFTWARE ENGINEER</small></div>}</div>
        </div>
        <a className="hero-scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={15}/></a>
      </section>

      <section id="about" className="content-section about-section">
        <div className="about-layout">
          <motion.div className="about-lead-column" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduceMotion ? 0 : .45 }}>
            <span className="about-kicker">{about?.sectionLabel || "ABOUT ME"}</span>
            <h2>{about?.sectionHeading || <>Curious about the <em>why</em> behind every build.</>}</h2>
            {about?.shortIntroduction && <p className="about-short-intro">{about.shortIntroduction}</p>}
            {about?.imageUrl && <Image className="about-image" src={about.imageUrl} alt={`${p.name} — about`} width={700} height={500} sizes="(max-width: 760px) 100vw, 42vw"/>}
          </motion.div>
          <motion.div className="about-copy" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduceMotion ? 0 : .45, delay: reduceMotion ? 0 : .08 }}>
            <div className="about-biography">{(about?.biography || p.bio).split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}{about?.additionalBiography && <p>{about.additionalBiography}</p>}</div>
          </motion.div>
        </div>
        <div className="about-notebook-carousel" aria-label="About information cards" onMouseEnter={() => setAboutCarouselPaused(true)} onMouseLeave={() => setAboutCarouselPaused(false)} onFocusCapture={() => setAboutCarouselPaused(true)} onBlurCapture={() => setAboutCarouselPaused(false)}><button type="button" className="about-carousel-arrow about-carousel-prev" onClick={() => aboutCarouselRef.current?.scrollBy({ left: -310, behavior: "smooth" })} aria-label="Previous About card"><ArrowLeft size={17}/></button><div className="about-notebook-viewport" ref={aboutCarouselRef} tabIndex={0}><div className="about-notebook-track">{[...aboutPages, ...aboutPages].map((page, index) => { const Icon = page.icon; const pageIndex = index % aboutPages.length; return <article key={`${page.id}-${index}`} className="about-notebook"><span className="about-notebook-binding" aria-hidden="true"/><span className="about-notebook-page-number">0{pageIndex + 1}</span><Icon className="about-notebook-icon" size={20}/><h3 className="about-notebook-title">{page.title}</h3><span className="about-notebook-cover-line" aria-hidden="true"/><p className="about-notebook-content">{page.content}</p></article>; })}</div></div><button type="button" className="about-carousel-arrow about-carousel-next" onClick={() => aboutCarouselRef.current?.scrollBy({ left: 310, behavior: "smooth" })} aria-label="Next About card"><ArrowRight size={17}/></button><div className="about-carousel-dots" aria-hidden="true">{aboutPages.map(page => <span key={page.id}/>)}</div></div>
      </section>

      <section id="skills" className="content-section skills-section">
        <div className="skills-heading">
          <span className="skills-kicker">02 / MY TECHNICAL EXPERTISE</span>
          <div className="skills-heading-row"><h2>Ideas into <em>systems.</em></h2><p>The technologies and tools I use to build applications, analyze data, and explore intelligent solutions.</p></div>
        </div>
        {skillsForOrbit.length ? <motion.div className="skill-universe-layout" initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduceMotion ? 0 : .5 }}>
          <div className="skills-showcase" onMouseEnter={() => setSkillsShowcasePaused(true)} onMouseLeave={() => setSkillsShowcasePaused(false)}><button type="button" className="skills-showcase-arrow" onClick={() => skillsShowcaseRef.current?.scrollBy({ left: -300, behavior: "smooth" })} aria-label="Previous technologies"><ArrowLeft size={17}/></button><div className={`skills-showcase-viewport${skillsShowcasePaused ? " is-paused" : ""}`} ref={skillsShowcaseRef} tabIndex={0}><div className="skills-showcase-track">{[...technologyShowcase, ...technologyShowcase].map((technology, index) => <span className="technology-item" key={`${technology}-${index}`}><span className="technology-mark" aria-hidden="true">{technology.slice(0, 2).toUpperCase()}</span><span>{technology}</span></span>)}</div></div><button type="button" className="skills-showcase-arrow" onClick={() => skillsShowcaseRef.current?.scrollBy({ left: 300, behavior: "smooth" })} aria-label="Next technologies"><ArrowRight size={17}/></button></div>
          <nav className="skill-category-guide" aria-label="Skill categories">{orbitCategories.map(category => { const Icon = category.icon; return <button key={category.name} type="button" className={`skill-category-choice${skillCategory === category.name ? " is-active" : ""}`} onClick={() => setSkillCategory(category.name)} aria-pressed={skillCategory === category.name}><Icon size={18}/><span>{category.name}</span></button>; })}</nav>
          <div className="skill-orbit-stage" style={{ "--orbit-radius": "clamp(142px, 17vw, 205px)" } as CSSProperties}>
            <div className="skill-orbit-ring" aria-hidden="true"><span className="orbit-dot orbit-dot-one"/><span className="orbit-dot orbit-dot-two"/><span className="orbit-dot orbit-dot-three"/><span className="orbit-dot orbit-dot-four"/></div>
            <div className="skill-core" aria-hidden="true"><span className="skill-core-pulse"/><Code2 size={43}/><span className="skill-core-label">BUILD</span></div>
            <div className="skill-orbit-rotation">{orbitCategories.map((category, index) => { const Icon = category.icon; const angle = (360 / orbitCategories.length) * index; return <button key={category.name} type="button" className={`skill-orbit-item${skillCategory === category.name ? " is-selected" : ""}`} style={{ "--orbit-angle": `${angle}deg` } as CSSProperties} onClick={() => setSkillCategory(category.name)} aria-label={`Show ${category.name}`} aria-pressed={skillCategory === category.name} title={category.name}><span className="skill-orbit-counter"><Icon size={21}/></span></button>; })}</div>
          </div>
          {selectedCategory && <article className="skill-detail-card" aria-live="polite"><div className="skill-detail-heading"><span className="skill-detail-icon"><selectedCategory.icon size={21}/></span><div><span>SKILL CATEGORY</span><h3>{selectedCategory.name}</h3></div></div><p className="skill-detail-description">{skillCategoryContent[selectedCategory.name]?.description || `Tools and skills I use across ${selectedCategory.name.toLowerCase()}.`}</p>{selectedCategory.skills.length ? <ul className="skill-detail-tags">{selectedCategory.skills.map(skill => <li key={skill.id}>{skill.name}</li>)}</ul> : <p className="skill-detail-empty">No saved skills in this category yet.</p>}</article>}
        </motion.div> : <p className="empty-state">Skills will appear here when added in the portfolio dashboard.</p>}
      </section>

      <section id="projects" className="content-section projects-section">
        <div className="section-intro-grid"><h2>Work with a <em>purpose.</em></h2><p>A selection of things I’ve been building and learning from. Open a project to see more detail.</p></div>
        {categories.length > 1 && <div className="project-filter" role="group" aria-label="Filter projects by category">{categories.map(value => <button type="button" key={value} className={category === value ? "active" : ""} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>)}</div>}
        {activeProject ? <div className="project-device" onMouseEnter={() => setProjectHovered(true)} onMouseLeave={() => setProjectHovered(false)}><div className="project-device-speaker" aria-hidden="true"/><div className="project-device-screen"><div className="project-carousel" onTouchStart={event => { projectTouchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { const start = projectTouchStart.current; const end = event.changedTouches[0]?.clientX ?? start; projectTouchStart.current = null; if (start === null || end === null || Math.abs(end - start) < 40 || carouselProjects.length < 2) return; setProjectSlide(index => (index + (end < start ? 1 : -1) + carouselProjects.length) % carouselProjects.length); }}>
          <div className="project-carousel-track">{carouselProjects.map((project, index) => { const offset = (index - projectSlide + carouselProjects.length) % carouselProjects.length; const position = offset === 0 ? "active" : offset === 1 ? "next" : offset === 2 ? "next-two" : offset === carouselProjects.length - 1 ? "previous" : "hidden"; return <article className={`project-carousel-card is-${position}`} key={project.id}><button type="button" className="project-carousel-open" onClick={event => { dialogTrigger.current = event.currentTarget; setSelectedProject(project); }} aria-label={`View details for ${project.title}`}><ProjectVisual project={project} priority={position === "active"}/><div className="project-carousel-copy"><div className="project-card-meta"><span>{project.category}</span><span>{project.status}</span></div><h3>{project.title}</h3><p>{project.summary}</p><div className="project-tags">{project.technologies.slice(0, 6).map(technology => <span key={technology}>{technology}</span>)}</div></div></button><div className="project-card-links">{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer"><Github size={15}/> Source</a>}{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={14}/></a>}</div></article>; })}</div>
          <button type="button" className="project-carousel-arrow project-carousel-prev" onClick={() => setProjectSlide(index => (index - 1 + carouselProjects.length) % carouselProjects.length)} aria-label="Previous project"><ArrowLeft size={18}/></button><button type="button" className="project-carousel-arrow project-carousel-next" onClick={() => setProjectSlide(index => (index + 1) % carouselProjects.length)} aria-label="Next project"><ArrowRight size={18}/></button>
          <div className="project-carousel-dots" role="tablist" aria-label="Project slides">{carouselProjects.map((project, index) => <button key={project.id} type="button" role="tab" aria-selected={projectSlide === index} className={projectSlide === index ? "is-active" : ""} onClick={() => setProjectSlide(index)} aria-label={`Show ${project.title}`}/>)}</div>
        </div></div><div className="project-device-home" aria-hidden="true"/></div> : <p className="empty-state">Project details will appear here when added in the portfolio dashboard.</p>}
      </section>

      <section id="experience" className="content-section experience-section">
        <div className="section-intro-grid"><h2>Learning through <em>practice.</em></h2><p>Education and experience entries shared through the portfolio.</p></div>
        {p.experiences.length ? <div className="experience-accordion">{p.experiences.map((item, index) => {
          const isExpanded = expandedExperienceId === item.id;
          const Icon = index === 1 || /ai|machine/i.test(item.title) ? BrainCircuit : index === 2 || /independent/i.test(item.title) ? Code2 : BriefcaseBusiness;
          const headingId = `experience-heading-${item.id}`;
          const panelId = `experience-panel-${item.id}`;
          return <article className={`experience-accordion-card${isExpanded ? " is-expanded" : ""}`} key={item.id}>
            <button type="button" className="experience-accordion-trigger" aria-expanded={isExpanded} aria-controls={panelId} id={headingId} onClick={() => setExpandedExperienceId(current => current === item.id ? current : item.id)}>
              <span className="experience-accordion-icon" aria-hidden="true"><Icon size={19}/></span>
              <span className="experience-accordion-summary"><span className="experience-date">{new Date(item.startDate).getFullYear()} <span>—</span> {item.current ? "Present" : item.endDate ? new Date(item.endDate).getFullYear() : ""}</span><strong>{item.title}</strong><span className="experience-org">{item.organization}{item.location ? ` · ${item.location}` : ""}</span></span>
              <span className="experience-accordion-chevron" aria-hidden="true"><ArrowDown size={18}/></span>
            </button>
            <div className="experience-accordion-panel" id={panelId} role="region" aria-labelledby={headingId}><div className="experience-accordion-panel-inner"><p>{item.description}</p></div></div>
          </article>;
        })}</div> : <p className="empty-state">No experience has been added yet.</p>}
      </section>

      <section id="certificates" className="content-section certificates-section">
        <div className="section-intro-grid"><h2>Keep on <em>learning.</em></h2><p>Training and certificates recorded in my portfolio.</p></div>
        {p.certificates.length ? <div className="certificate-grid">{p.certificates.map(certificate => { const imageUrl = certificate.previewImageUrl || (certificate.mediaUrl && !isPdf(certificate.mediaUrl) ? certificate.mediaUrl : null); return <article className="certificate-card" key={certificate.id}>{imageUrl ? <a className="certificate-thumb" href={imageUrl} target="_blank" rel="noreferrer" aria-label={`View image for ${certificate.title}`}><Image src={imageUrl} alt={`${certificate.title} certificate`} fill sizes="(max-width: 700px) 100vw, 32vw"/></a> : <div className="certificate-thumb certificate-placeholder"><Award size={29}/></div>}<div className="certificate-copy"><div className="certificate-date">{certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString(undefined, { year: "numeric", month: "short" }) : "CERTIFICATE"}</div><h3>{certificate.title}</h3><p>{certificate.issuer}</p><div className="certificate-actions">{certificate.mediaUrl && isPdf(certificate.mediaUrl) && <a href={`/api/certificates/${encodeURIComponent(certificate.id)}/view`} target="_blank" rel="noreferrer">View certificate <ArrowUpRight size={15}/></a>}{certificate.credentialUrl && <a href={certificate.credentialUrl} target="_blank" rel="noreferrer">Verify <ExternalLink size={14}/></a>}</div></div></article>; })}</div> : <p className="empty-state">Certificates will appear here when added to the portfolio.</p>}
      </section>

      <section id="contact" className="content-section contact-section">
        <div className="contact-handshake" aria-hidden="true">
          <span className="handshake-glow handshake-glow-one" />
          <span className="handshake-glow handshake-glow-two" />
          <svg className="handshake-lines" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice"><path d="M70 330C245 218 332 239 480 305M1128 330C955 218 868 239 720 305M190 130C360 84 430 145 510 235M1010 130C840 84 770 145 690 235"/><circle cx="480" cy="305" r="4"/><circle cx="720" cy="305" r="4"/></svg>
          <svg className="contact-hand contact-hand-left" viewBox="0 0 420 300"><defs><linearGradient id="hand-blue-left" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9de7ff"/><stop offset=".35" stopColor="#248fe0"/><stop offset="1" stopColor="#073a78"/></linearGradient></defs><path d="M15 214c42-25 79-44 116-56l20-71c5-16 19-22 30-16 9 5 11 14 8 27l-10 43 19-73c4-16 18-22 29-16 10 5 12 15 9 28l-13 70 22-77c4-15 18-20 28-14 9 6 11 15 7 28l-15 77 23-64c5-14 18-19 28-12 8 6 9 15 5 27l-23 76c42-21 70-16 84 6 14 23-4 46-37 60-42 17-88 30-137 35-47 5-88-2-123-22L15 255Z"/><path className="hand-highlight" d="M128 160c45 22 75 48 101 82 28 36 62 51 103 46"/></svg>
          <svg className="contact-hand contact-hand-right" viewBox="0 0 420 300"><defs><linearGradient id="hand-blue-right" x1="1" y1="0" x2="0" y2="1"><stop stopColor="#9de7ff"/><stop offset=".35" stopColor="#248fe0"/><stop offset="1" stopColor="#073a78"/></linearGradient></defs><path d="M405 214c-42-25-79-44-116-56l-20-71c-5-16-19-22-30-16-9 5-11 14-8 27l10 43-19-73c-4-16-18-22-29-16-10 5-12 15-9 28l13 70-22-77c-4-15-18-20-28-14-9 6-11 15-7 28l15 77-23-64c-5-14-18-19-28-12-8 6-9 15-5 27l23 76c-42-21-70-16-84 6-14 23 4 46 37 60 42 17 88 30 137 35 47 5 88-2 123-22l30-13Z"/><path className="hand-highlight" d="M292 160c-45 22-75 48-101 82-28 36-62 51-103 46"/></svg>
          <span className="contact-particle particle-one" /><span className="contact-particle particle-two" /><span className="contact-particle particle-three" />
        </div>
        <div className="contact-layout"><div className="contact-copy"><h2>Have an idea?<br/><em>Let’s talk.</em></h2><p>Open to internship opportunities, collaborative builds, and conversations about software engineering and AI.</p><div className="contact-links">{p.email && <a href={`mailto:${p.email}`}><Mail size={17}/>{p.email}</a>}{p.socialLinks.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer"><SocialIcon label={link.label}/>{link.label}<ArrowUpRight size={13}/></a>)}</div></div>
          <form className="contact-form" onSubmit={contact}><div className="contact-form-heading"><p>Tell me a little about what you have in mind.</p></div><div className="contact-input-grid"><label>Name<input name="name" required maxLength={160} placeholder="Your name"/></label><label>Email<input name="email" required type="email" maxLength={320} placeholder="you@example.com"/></label><label className="contact-wide">Subject<input name="subject" required maxLength={240} placeholder="What would you like to discuss?"/></label><label className="contact-wide">Message<textarea name="message" required minLength={10} maxLength={5000} placeholder="A few lines about the context…"/></label></div><div className="honeypot" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off"/></div><div className="contact-submit-row"><button className="button button-primary" disabled={sending}>{sending ? "Sending…" : <>Send message <Send size={16}/></>}</button>{notice && <p className="form-notice" role="status">{notice}</p>}</div></form>
        </div>
      </section>
    </main>

    <footer className="site-footer"><a className="footer-brand" href="#top">HA<span>/</span></a><span>© {new Date().getFullYear()} {p.name}</span><div className="footer-socials">{p.socialLinks.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer" aria-label={link.label}><SocialIcon label={link.label}/></a>)}</div><nav aria-label="Footer navigation">{navItems.map(item => scrollLink(item.toLowerCase(), item))}</nav><a className="back-to-top" href="#top">Back to top <ArrowUpRight size={14}/></a></footer>

    <AnimatePresence>{selectedProject && <motion.div className="project-dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={event => { if (event.target === event.currentTarget) setSelectedProject(null); }}><motion.section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" aria-describedby="project-dialog-summary" initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}><button className="dialog-close" type="button" aria-label="Close project details" onClick={() => setSelectedProject(null)}><X size={19}/></button><ProjectVisual project={selectedProject}/><div className="dialog-content"><div className="project-card-meta"><span>{selectedProject.category}</span><span>{selectedProject.status}</span></div><h2 id="project-dialog-title">{selectedProject.title}</h2><p id="project-dialog-summary">{selectedProject.description}</p><div className="project-tags">{selectedProject.technologies.map(technology => <span key={technology}>{technology}</span>)}</div><div className="project-card-links">{selectedProject.githubUrl && <a href={selectedProject.githubUrl} target="_blank" rel="noreferrer"><Github size={15}/> Source</a>}{selectedProject.liveUrl && <a href={selectedProject.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={14}/></a>}</div></div></motion.section></motion.div>}</AnimatePresence>
  </div>;
}
