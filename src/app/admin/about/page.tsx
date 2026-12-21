import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import AboutEditor from "@/components/admin/AboutEditor";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return <AdminShell email={admin.email} active="About"><header className="admin-page-heading"><div><span className="admin-eyebrow">PORTFOLIO CONTROL ROOM / CONTENT</span><h1>About</h1><p>Edit the story visitors see in your portfolio.</p></div></header><AboutEditor /></AdminShell>;
}
