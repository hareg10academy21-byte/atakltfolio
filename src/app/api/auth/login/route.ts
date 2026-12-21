import { NextResponse } from "next/server";
import { authenticateAdmin } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
const attempts = new Map<string, { count: number; until: number }>();
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now(); const state = attempts.get(ip);
  if (state && state.until > now && state.count >= 8) return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid email or password" }, { status: 400 });
  const valid = await authenticateAdmin(parsed.data.email, parsed.data.password);
  if (!valid) { attempts.set(ip, state && state.until > now ? { count: state.count + 1, until: state.until } : { count: 1, until: now + 15 * 60_000 }); return NextResponse.json({ error: "Invalid email or password" }, { status: 401 }); }
  attempts.delete(ip); return NextResponse.json({ success: true });
}
