import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Github, Linkedin, Mail, Menu, Moon, Send, Shield, Sparkles, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";

const fallbackProfile = { name: "Haregeweyn Ataklt", headline: "Software Engineer / Full-Stack Developer", bio: "I’m a 4th-year Software Engineering student at Bahir Dar University. I’m interested in full-stack development, software engineering, artificial intelligence, machine learning, and DevOps.", location: "Bahir Dar, Ethiopia", email: "", githubUrl: "", linkedinUrl: "", cvUrl: "" };
const fallbackSkills = ["Full-Stack Development", "Software Engineering", "Artificial Intelligence", "Machine Learning", "DevOps"];

export default function Home() {
  const { data } = trpc.portfolio.get.useQuery();
  const submit = trpc.portfolio.contact.useMutation({ onSuccess: () => { toast.success("Message sent. I’ll get back to you soon."); setForm({ name: "", email: "", subject: "", message: "" }); }, onError: (e) => toast.error(e.message) });
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const profile = data?.profile ?? fallbackProfile;
  const projects = data?.projects ?? [];
  const skillGroups = useMemo(() => {
    const groups = new Map<string, string[]>();
    (data?.skills?.length ? data.skills : fallbackSkills.map((name, sortOrder) => ({ name, category: sortOrder < 2 ? "Software Engineering" : "Areas of Interest", sortOrder }))).forEach(skill => {
      const group = groups.get(skill.category) ?? [];
      group.push(skill.name);
      groups.set(skill.category, group);
    });
    return [...groups.entries()];
  }, [data?.skills]);

  const go = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };
  const onSubmit = (e: React.FormEvent) => { e.preventDefault(); submit.mutate(form); };

  return <div className={dark ? "site dark-site" : "site"}>
    <header className="site-header"><a className="brand" href="#top"><span className="brand-mark">HA<span>/</span></span><span>Haregeweyn Ataklt</span></a><nav className={menuOpen ? "nav open" : "nav"}>{["about", "skills", "projects", "contact"].map(x => <button key={x} onClick={() => go(x)}>{x}</button>)}<Link href="/admin" className="nav-admin"><Shield size={14} /> Admin</Link></nav><div className="header-actions"><button className="icon-button" aria-label="Toggle theme" onClick={() => { setDark(!dark); document.documentElement.classList.toggle("light") }}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button><button className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={18} /> : <Menu size={18} />}</button></div></header>

    <main id="top">
      <section className="hero parallax-scene">
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="hero-copy"><div className="eyebrow"><span className="pulse" /> Available for thoughtful collaborations</div><h1>{profile.headline}</h1><p>{profile.bio}</p><div className="hero-ctas"><Button onClick={() => go("projects")}>View selected work <ArrowUpRight size={16} /></Button><button className="text-link" onClick={() => go("contact")}>Let’s talk <span>↗</span></button></div><div className="hero-meta"><span>Based in {profile.location}</span><span className="line" /><span>Full-stack / AI learner</span></div></div>
        <div className="hero-foreground" /><div className="hero-stamp"><Sparkles size={15} /><span>Build with intent</span></div><div className="scroll-cue">Scroll to explore <span>↓</span></div>
      </section>

      <section id="about" className="section about-section"><div className="section-kicker"><span>01</span><span>About / approach</span></div><div className="about-grid"><h2>Curious about the <em>why</em> behind every build.</h2><div className="about-copy"><p>{profile.bio}</p><p>4th-year Software Engineering student at Bahir Dar University. My interests include full-stack development, software engineering, artificial intelligence, machine learning, and DevOps.</p>{profile.cvUrl && <a className="cv-link" href={profile.cvUrl} target="_blank" rel="noreferrer"><Download size={15} /> View / download CV</a>}<div className="signature"><span className="signature-mark">HA/</span><span>Learning in public.<br />Building for the real world.</span></div></div></div></section>

      <section id="skills" className="section skills-section"><div className="section-kicker"><span>02</span><span>Technical range</span></div><div className="section-intro"><h2>Tools for turning<br /><em>ideas into systems.</em></h2><p>My current focus areas. Specific technologies can be added as my project experience is confirmed.</p></div><div className="skill-groups">{skillGroups.map(([group, items], i) => <div className="skill-group" key={group}><div className="group-num">0{i + 1}</div><h3>{group}</h3><div className="skill-list">{items.map(item => <span key={item}>{item}<Check size={13} /></span>)}</div></div>)}</div></section>

      <section id="projects" className="section projects-section"><div className="section-kicker"><span>03</span><span>Selected work</span></div><div className="section-intro project-intro"><h2>Proof of work,<br /><em>not just promise.</em></h2><p>Project stories are editable in the admin workspace. Nothing here is presented as finished or deployed without the facts to back it up.</p></div><div className="project-list">{projects.length ? projects.map((project, index) => <article className="project-row" key={project.id}><div className="project-index">0{index + 1}</div><div className="project-main"><div className="project-image" style={project.imageUrl ? { backgroundImage: `url(${project.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}><div className="project-image-glow" />{!project.imageUrl && <span>{project.name.slice(0, 2).toUpperCase()}</span>}</div><div><div className="project-topline"><span>{project.category}</span><span>{project.status}</span></div><h3>{project.name}</h3><p>{project.description}</p><div className="project-tags">{project.technologies.split(",").map(t => <span key={t}>{t.trim()}</span>)}</div></div></div><div className="project-links">{project.githubUrl && <a className="project-arrow" aria-label={`${project.name} GitHub`} href={project.githubUrl} target="_blank" rel="noreferrer"><Github size={18} /></a>}{project.liveUrl && <a className="project-arrow" aria-label={`${project.name} live demo`} href={project.liveUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={20} /></a>}</div></article>) : <p className="empty-state">Project details will appear here once they are added in the admin workspace.</p>}</div></section>

      <section id="contact" className="section contact-section"><div className="section-kicker"><span>04</span><span>Start a conversation</span></div><div className="contact-grid"><div><h2>Have a problem<br /><em>worth solving?</em></h2><p>Tell me a little about it. I’m open to internships, collaborative builds, and conversations about software engineering and AI.</p><div className="contact-links"><a href={profile.email ? `mailto:${profile.email}` : undefined}><Mail size={16} /> {profile.email || "Add an email address in admin"}</a>{profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>}{profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>}</div></div><form className="contact-form" onSubmit={onSubmit}><label>Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label><label>Email<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>Subject<input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="What would you like to build?" /></label><label>Message<textarea required minLength={10} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="A few lines about the context..." /></label><Button type="submit" disabled={submit.isPending}>{submit.isPending ? "Sending..." : <>Send message <Send size={15} /></>}</Button></form></div></section>
    </main><footer className="footer"><span>© {new Date().getFullYear()} Haregeweyn Ataklt</span><span>Built with care / React + tRPC + Drizzle</span><a href="#top">Back to top ↑</a></footer>
  </div>;
}
