import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { handleError } from "@/lib/http";
type Ctx={params:Promise<{id:string}>};
export async function PATCH(req:Request,ctx:Ctx){try{await requireAdmin();const body=await req.json();if(typeof body.isRead!=="boolean")return NextResponse.json({error:"isRead must be boolean"},{status:400});return NextResponse.json(await prisma.contactMessage.update({where:{id:(await ctx.params).id},data:{isRead:body.isRead}}));}catch(e){return handleError(e);}}
export async function DELETE(_req:Request,ctx:Ctx){try{await requireAdmin();await prisma.contactMessage.delete({where:{id:(await ctx.params).id}});return NextResponse.json({success:true});}catch(e){return handleError(e);}}
