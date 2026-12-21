import Link from "next/link";
import { redirect } from "next/navigation";
import AboutEditor from "@/components/admin/AboutEditor";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return <main className="admin-page">
    <Link className="brand" href="/">HA/ <span>Workspace</span></Link>
    <header className="admin-heading"><div><small>PORTFOLIO CONTROL ROOM · {admin.email}</small><h1>About</h1></div><Link className="admin-btn" href="/admin/dashboard">Back to dashboard</Link></header>
    <nav className="admin-nav" aria-label="Admin navigation">
      <Link href="/admin/dashboard">Overview</Link><Link href="/admin/dashboard?tab=Profile">Profile</Link><Link className="active" href="/admin/about">About</Link>
      <Link href="/admin/dashboard?tab=Projects">Projects</Link><Link href="/admin/dashboard?tab=Skills">Skills</Link><Link href="/admin/dashboard?tab=Experience">Experience</Link><Link href="/admin/dashboard?tab=Certificates">Certificates</Link><Link href="/admin/dashboard?tab=Messages">Messages</Link><Link href="/admin/dashboard?tab=Settings">Settings</Link>
    </nav>
    <AboutEditor />
  </main>;
}
