import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { experienceSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
type Ctx={params:Promise<{id:string}>};
export async function PUT(req:Request,ctx:Ctx){try{await requireAdmin();const parsed=experienceSchema.safeParse(await req.json());if(!parsed.success)return NextResponse.json({error:"Invalid experience",details:parsed.error.issues.map(issue=>({field:issue.path.join("."),message:issue.message}))},{status:400});return NextResponse.json(await prisma.experience.update({where:{id:(await ctx.params).id},data:parsed.data}));}catch(e){return handleError(e);}}
export async function DELETE(_req:Request,ctx:Ctx){try{await requireAdmin();await prisma.experience.delete({where:{id:(await ctx.params).id}});return NextResponse.json({success:true});}catch(e){return handleError(e);}}
