import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import PortfolioImport from "@/components/admin/PortfolioImport";
import { getAdmin } from "@/lib/auth";
export default async function ImportPage(){const admin=await getAdmin();if(!admin)redirect("/admin/login");return <AdminShell email={admin.email} active="Import Data"><header className="admin-page-heading"><div><span className="admin-eyebrow">PORTFOLIO CONTROL ROOM / IMPORT</span><h1>Import portfolio data.</h1><p>Safely transfer content without overwriting existing production records.</p></div></header><PortfolioImport/></AdminShell>}
