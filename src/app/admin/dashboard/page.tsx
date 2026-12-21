import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import Dashboard from "@/components/admin/Dashboard";
export const dynamic="force-dynamic";
export default async function DashboardPage({searchParams}:{searchParams:Promise<{tab?:string}>}){const admin=await getAdmin();if(!admin)redirect("/admin/login");const {tab}=await searchParams;return <Dashboard email={admin.email} initialTab={tab}/>}
