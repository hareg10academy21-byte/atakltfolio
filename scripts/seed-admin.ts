import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || email === "admin@example.com" || !password || password.length < 12 || password.startsWith("replace-") || !process.env.AUTH_SECRET || process.env.AUTH_SECRET.startsWith("generate-") || process.env.AUTH_SECRET.startsWith("replace-") || process.env.AUTH_SECRET.length < 32) throw new Error("Set a real ADMIN_EMAIL, ADMIN_PASSWORD (12+ characters), and random AUTH_SECRET (32+ characters) in .env before seeding.");
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({ where: { email }, create: { email, passwordHash }, update: { passwordHash } });
  console.log(`Administrator ${email} is ready.`);
}
main().finally(() => prisma.$disconnect());
