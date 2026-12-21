import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError } from "@/lib/http";
const linksSchema=z.object({links:z.array(z.object({label:z.string().trim().min(1).max(80),url:z.string().url().refine(v=>v.startsWith("https://"),"HTTPS required")})).max(20)});
export async function PUT(request: Request) { try { await requireAdmin(); const parsed=linksSchema.safeParse(await request.json()); if(!parsed.success)return NextResponse.json({error:"Invalid social links"},{status:400}); const profile=await prisma.profile.findFirst()??await prisma.profile.create({data:{}}); await prisma.$transaction([prisma.socialLink.deleteMany({where:{profileId:profile.id}}),...parsed.data.links.map((data,index)=>prisma.socialLink.create({data:{...data,sortOrder:index,profileId:profile.id}}))]);return NextResponse.json({success:true});} catch(error){return handleError(error);} }
