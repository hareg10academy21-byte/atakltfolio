import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError } from "@/lib/http";
export async function GET() { try { await requireAdmin(); return NextResponse.json(await prisma.siteSettings.findUnique({where:{id:"main"}})); } catch(error) { return handleError(error); } }
export async function PUT(request:Request) { try { await requireAdmin(); const body=await request.json(); if(typeof body.title!=="string"||body.title.length>180||typeof body.description!=="string"||body.description.length>500||!['dark','light'].includes(body.theme)) return NextResponse.json({error:"Invalid settings"},{status:400}); return NextResponse.json(await prisma.siteSettings.upsert({where:{id:"main"},create:{title:body.title,description:body.description,theme:body.theme},update:{title:body.title,description:body.description,theme:body.theme}})); } catch(error) { return handleError(error); } }
