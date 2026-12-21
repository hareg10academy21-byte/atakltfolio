import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { contactMessages, profile, projects, skills } from "../drizzle/schema";
import { createContactMessage, getAdminData, getDb, getPortfolioData } from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { and, eq } from "drizzle-orm";

const skillInput = z.object({ name: z.string().min(1).max(120), category: z.string().min(1).max(120), description: z.string().max(260).optional(), sortOrder: z.number().int().default(0) });
const projectInput = z.object({ name: z.string().min(1).max(160), slug: z.string().min(1).max(180).regex(/^[a-z0-9-]+$/), description: z.string().min(1), category: z.string().min(1).max(120), status: z.string().max(80).default("In progress"), technologies: z.string().min(1), githubUrl: z.string().url().optional().or(z.literal("")), liveUrl: z.string().url().optional().or(z.literal("")), imageUrl: z.string().url().optional().or(z.literal("")), featured: z.number().int().min(0).max(1).default(0), published: z.number().int().min(0).max(1).default(1), sortOrder: z.number().int().default(0) });

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  portfolio: router({
    get: publicProcedure.query(() => getPortfolioData()),
    contact: publicProcedure.input(z.object({ name: z.string().min(2).max(160), email: z.string().email(), subject: z.string().min(2).max(240), message: z.string().min(10).max(5000) })).mutation(({ input }) => createContactMessage(input).then(() => ({ success: true }))),
  }),
  admin: router({
    data: adminProcedure.query(() => getAdminData()),
    skills: router({
      create: adminProcedure.input(skillInput).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.insert(skills).values(input); return { success: true }; }),
      update: adminProcedure.input(skillInput.extend({ id: z.number().int() })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); const { id, ...values } = input; await db.update(skills).set(values).where(eq(skills.id, id)); return { success: true }; }),
      delete: adminProcedure.input(z.object({ id: z.number().int() })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.delete(skills).where(eq(skills.id, input.id)); return { success: true }; }),
    }),
    projects: router({
      create: adminProcedure.input(projectInput).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.insert(projects).values(input); return { success: true }; }),
      update: adminProcedure.input(projectInput.extend({ id: z.number().int() })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); const { id, ...values } = input; await db.update(projects).set(values).where(eq(projects.id, id)); return { success: true }; }),
      delete: adminProcedure.input(z.object({ id: z.number().int() })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.delete(projects).where(eq(projects.id, input.id)); return { success: true }; }),
    }),
    messages: router({
      markRead: adminProcedure.input(z.object({ id: z.number().int(), isRead: z.number().int().min(0).max(1) })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.update(contactMessages).set({ isRead: input.isRead }).where(eq(contactMessages.id, input.id)); return { success: true }; }),
      delete: adminProcedure.input(z.object({ id: z.number().int() })).mutation(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.delete(contactMessages).where(eq(contactMessages.id, input.id)); return { success: true }; }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
