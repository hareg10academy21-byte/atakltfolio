import { cookies } from "next/headers";
import { createHmac, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const SESSION_COOKIE = "ataklt_admin";
const SESSION_DAYS = 7;
const hash = (value: string) => { const secret=process.env.AUTH_SECRET; if(!secret||secret.length<32) throw new Error("AUTH_SECRET must contain at least 32 characters"); return createHmac("sha256",secret).update(value).digest("hex"); };

export async function authenticateAdmin(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return false;
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await prisma.adminSession.create({ data: { tokenHash: hash(token), expiresAt, adminId: admin.id } });
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
  return true;
}

export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.adminSession.findUnique({ where: { tokenHash: hash(token) }, include: { admin: true } });
  if (!session || session.expiresAt <= new Date()) {
    if (session) await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  return session.admin;
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}

export async function logoutAdmin() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await prisma.adminSession.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(SESSION_COOKIE);
}

export async function changeAdminPassword(adminId: string, currentPassword: string, newPassword: string) {
  const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) return false;
  await prisma.adminUser.update({ where: { id: adminId }, data: { passwordHash: await bcrypt.hash(newPassword, 12) } });
  await prisma.adminSession.deleteMany({ where: { adminId } });
  (await cookies()).delete(SESSION_COOKIE);
  return true;
}
