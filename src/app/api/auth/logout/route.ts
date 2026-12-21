import { NextResponse } from "next/server";
import { logoutAdmin, requireAdmin, changeAdminPassword } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
export async function POST() { await logoutAdmin(); return NextResponse.json({ success: true }); }
export async function PUT(request: Request) {
  try { const admin = await requireAdmin(); const parsed = changePasswordSchema.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: "New password must be at least 12 characters" }, { status: 400 }); const changed = await changeAdminPassword(admin.id, parsed.data.currentPassword, parsed.data.newPassword); return changed ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Current password is incorrect" }, { status: 400 }); } catch (e) { return handleError(e); }
}
