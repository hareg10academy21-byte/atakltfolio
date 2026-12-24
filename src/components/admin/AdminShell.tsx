"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BookOpenText, BriefcaseBusiness, FolderKanban, GraduationCap, LayoutDashboard, LogOut, Mail, Menu, Moon, Settings2, Sun, UserRound, Wrench, X } from "lucide-react";
import { useTheme } from "@/components/shared/ThemeProvider";

export type AdminArea = "Overview" | "Profile" | "About" | "Projects" | "Skills" | "Experience" | "Certificates" | "Messages" | "Import Data" | "Settings";
const nav: { label: AdminArea; icon: typeof LayoutDashboard }[] = [
  { label: "Overview", icon: LayoutDashboard }, { label: "Profile", icon: UserRound }, { label: "About", icon: BookOpenText },
  { label: "Projects", icon: FolderKanban }, { label: "Skills", icon: Wrench }, { label: "Experience", icon: BriefcaseBusiness },
  { label: "Certificates", icon: GraduationCap }, { label: "Messages", icon: Mail }, { label: "Import Data", icon: FolderKanban }, { label: "Settings", icon: Settings2 },
];
const paths: Record<AdminArea, string> = { Overview: "/admin/dashboard", Profile: "/admin/dashboard?tab=Profile", About: "/admin/about", Projects: "/admin/dashboard?tab=Projects", Skills: "/admin/dashboard?tab=Skills", Experience: "/admin/dashboard?tab=Experience", Certificates: "/admin/dashboard?tab=Certificates", Messages: "/admin/dashboard?tab=Messages", "Import Data": "/admin/import", Settings: "/admin/dashboard?tab=Settings" };

type Props = { email: string; active: AdminArea; children: React.ReactNode; onNavigate?: (area: AdminArea) => void; onSignOut?: () => void | Promise<void> };
export default function AdminShell({ email, active, children, onNavigate, onSignOut }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { theme, toggleTheme } = useTheme();
  async function signOut() {
    setSigningOut(true);
    try { if (onSignOut) await onSignOut(); else { const response = await fetch("/api/auth/logout", { method: "POST" }); if (response.ok) window.location.href = "/admin/login"; } }
    finally { setSigningOut(false); }
  }
  return <div className={`admin-layout${collapsed ? " is-collapsed" : ""}`}>
    {menuOpen && <button className="admin-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`admin-sidebar${menuOpen ? " is-open" : ""}`}>
      <Link className="admin-brand" href="/admin/dashboard" aria-label="Portfolio workspace home"><span>HA<span>/</span></span><b>Studio</b></Link>
      <div className="admin-side-label">WORKSPACE</div>
      <nav className="admin-side-nav" aria-label="Admin navigation">
        {nav.map(({ label, icon: Icon }) => onNavigate && label !== "About" ? <button type="button" title={label} aria-label={label} key={label} className={active === label ? "active" : ""} onClick={() => { onNavigate(label); setMenuOpen(false); }}><Icon size={18}/><span>{label}</span>{active === label && <i/>}</button> : <Link key={label} title={label} aria-label={label} aria-current={active === label ? "page" : undefined} className={active === label ? "active" : ""} href={paths[label]} onClick={() => setMenuOpen(false)}><Icon size={18}/><span>{label}</span>{active === label && <i/>}</Link>)}
      </nav>
      <div className="admin-side-bottom"><Link className="admin-public-link" href="/" target="_blank"><ArrowUpRight size={16}/><span>View public site</span></Link><div className="admin-account"><div className="admin-avatar">{email.slice(0,1).toUpperCase()}</div><div className="admin-account-copy"><strong>Administrator</strong><span title={email}>{email}</span></div><button type="button" className="admin-icon-button" aria-label="Sign out" disabled={signingOut} onClick={() => void signOut()}><LogOut size={17}/></button></div></div>
    </aside>
    <div className="admin-main"><header className="admin-topbar"><button type="button" className="admin-icon-button admin-collapse-trigger" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}><Menu size={19}/></button><button type="button" className="admin-icon-button admin-menu-trigger" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button><div className="admin-breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div><button type="button" className="theme-toggle admin-theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}<span>{theme === "dark" ? "Light" : "Dark"} mode</span></button></header>
      <main className="admin-content">{children}</main>
    </div>
  </div>;
}
