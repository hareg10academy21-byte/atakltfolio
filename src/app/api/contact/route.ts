import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validations";

const attempts = new Map<string, { count: number; start: number }>();
const windowMs = 60 * 60_000;
const maxMessagesPerWindow = 5;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const state = attempts.get(ip);
  if (state && now - state.start < windowMs && state.count >= maxMessagesPerWindow) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check your name, email, subject, and message, then try again." }, { status: 400 });
  }

  // Honeypot: return a normal response to bots without storing their submission.
  if (parsed.data.website?.trim()) return NextResponse.json({ success: true }, { status: 201 });

  try {
    const message = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
      select: { id: true },
    });
    attempts.set(ip, state && now - state.start < windowMs
      ? { ...state, count: state.count + 1 }
      : { count: 1, start: now });
    return NextResponse.json({ success: true, id: message.id }, { status: 201 });
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "unknown";
    console.error("[contact] PostgreSQL insert failed", { code, name: error instanceof Error ? error.name : "UnknownError" });
    return NextResponse.json({ error: "The message service is temporarily unavailable. Please try again later." }, { status: 503 });
  }
}
