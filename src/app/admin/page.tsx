import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
export default async function AdminPage(){if(await getAdmin())redirect("/admin/dashboard");redirect("/admin/login")}
