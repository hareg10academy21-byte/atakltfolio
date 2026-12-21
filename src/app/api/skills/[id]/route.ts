import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { skillSchema } from "@/lib/validations";
import { handleError } from "@/lib/http";
type Ctx={params:Promise<{id:string}>};
export async function PUT(req:Request,ctx:Ctx){try{await requireAdmin();const parsed=skillSchema.safeParse(await req.json());if(!parsed.success)return NextResponse.json({error:"Invalid skill"},{status:400});return NextResponse.json(await prisma.skill.update({where:{id:(await ctx.params).id},data:parsed.data}));}catch(e){return handleError(e);}}
export async function DELETE(_req:Request,ctx:Ctx){try{await requireAdmin();await prisma.skill.delete({where:{id:(await ctx.params).id}});return NextResponse.json({success:true});}catch(e){return handleError(e);}}
