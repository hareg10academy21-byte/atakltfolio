import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import Dashboard from "@/components/admin/Dashboard";
import PortfolioImport from "@/components/admin/PortfolioImport";
import AdminShell from "@/components/admin/AdminShell";
export const dynamic="force-dynamic";
export default async function DashboardPage({searchParams}:{searchParams:Promise<{tab?:string}>}){const admin=await getAdmin();if(!admin)redirect("/admin/login");const {tab}=await searchParams;if(tab==="Import Data")return <AdminShell email={admin.email} active="Import Data"><header className="admin-page-heading"><div><span className="admin-eyebrow">PORTFOLIO CONTROL ROOM / IMPORT DATA</span><h1>Import Data</h1><p>Manage your import data content.</p></div></header><PortfolioImport/></AdminShell>;return <Dashboard email={admin.email} initialTab={tab}/>}
