import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/auth";

const MAX_BYTES=5*1024*1024;
const CLOUDINARY_TIMEOUT_MS=30_000;
const mimeByFolder={
  "portfolio/profile":new Set(["image/jpeg","image/png","image/webp","application/pdf"]),
  "portfolio/cv":new Set(["application/pdf"]),
  "portfolio/projects":new Set(["image/jpeg","image/png","image/webp"]),
  "portfolio/certificates":new Set(["image/jpeg","image/png","image/webp","application/pdf"]),
  "portfolio/about":new Set(["image/jpeg","image/png","image/webp"]),
};
function validSignature(buffer:Buffer,mime:string){
  if(mime==="image/jpeg")return buffer.length>3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
  if(mime==="image/png")return buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if(mime==="image/webp")return buffer.toString("ascii",0,4)==="RIFF"&&buffer.toString("ascii",8,12)==="WEBP";
  if(mime==="application/pdf")return buffer.toString("ascii",0,5)==="%PDF-";
  return false;
}
export async function POST(request:Request){
 try{
  await requireAdmin();
  if(!isCloudinaryConfigured())return NextResponse.json({error:"Cloudinary is not configured"},{status:503});
  const form=await request.formData();const file=form.get("file");const folder=form.get("folder");
  if(!(file instanceof File)||typeof folder!=="string"||!Object.hasOwn(mimeByFolder,folder))return NextResponse.json({error:"Choose an allowed file and portfolio folder"},{status:400});
  if(file.size===0||file.size>MAX_BYTES)return NextResponse.json({error:"File must be between 1 byte and 5 MB"},{status:413});
  if(!mimeByFolder[folder as keyof typeof mimeByFolder].has(file.type))return NextResponse.json({error:"Unsupported file type"},{status:415});
  const buffer=Buffer.from(await file.arrayBuffer());if(!validSignature(buffer,file.type))return NextResponse.json({error:"File content does not match its declared type"},{status:415});
  // Cloudinary supports PDFs as image assets, enabling normal PDF delivery and page rendering.
  // Keep existing CV PDFs on raw storage so this change only affects certificate uploads.
  const resourceType=file.type==="application/pdf"&&folder!=="portfolio/certificates"?"raw":"image";
  const uploaded=await new Promise<{secure_url:string;public_id:string}>((resolve,reject)=>{
   let settled=false;
   const timer=setTimeout(()=>{
    if(settled)return;
    settled=true;
    stream.destroy(new Error("Cloudinary request timed out"));
    reject(Object.assign(new Error("Cloudinary request timed out"),{code:"ETIMEDOUT"}));
   },CLOUDINARY_TIMEOUT_MS);
   const stream=cloudinary.uploader.upload_stream({folder,resource_type:resourceType,unique_filename:true,overwrite:false,timeout:CLOUDINARY_TIMEOUT_MS},(error,result)=>{
    if(settled)return;
    settled=true;
    clearTimeout(timer);
    if(error||!result)return reject(error??new Error("Upload failed"));
    resolve({secure_url:result.secure_url,public_id:result.public_id});
   });
   stream.on("error",error=>{
    if(settled)return;
    settled=true;
    clearTimeout(timer);
    reject(error);
   });
   stream.end(buffer);
  });
  let url=uploaded.secure_url;
  // Keep the existing certificate delivery behavior unchanged. For CVs, persist
  // Cloudinary's canonical response exactly; appending a suffix here can make its
  // delivered URL diverge from the asset created by the upload.
  if(file.type==="application/pdf"&&folder==="portfolio/certificates"){
   const deliveryUrl=new URL(url);
   if(!/\.pdf$/i.test(deliveryUrl.pathname))deliveryUrl.pathname+=`.pdf`;
   url=deliveryUrl.toString();
  }
  return NextResponse.json({url,publicId:uploaded.public_id,resourceType,fileName:file.name},{status:201});
 }catch(error){if(error instanceof Error&&error.message==="Unauthorized")return NextResponse.json({error:"Unauthorized"},{status:401});const code=typeof error==="object"&&error!==null&&"code" in error?String(error.code):"unknown";const timedOut=code==="ETIMEDOUT"||Boolean(error instanceof Error&&/timeout|timed out/i.test(error.message));console.error("[media upload] Cloudinary request failed",{code,name:error instanceof Error?error.name:"UnknownError"});return NextResponse.json({error:timedOut?"Cloudinary could not be reached before the upload timed out. Check your internet/VPN/firewall connection, then try uploading again.":"Cloudinary upload failed. Check your Cloudinary account configuration and try again."},{status:503});}
}
export async function DELETE(request:Request){
 try{
  await requireAdmin();if(!isCloudinaryConfigured())return NextResponse.json({error:"Cloudinary is not configured"},{status:503});
  const body=await request.json();const {publicId,resourceType}=body;
  if(typeof publicId!=="string"||!/^portfolio\/(profile|cv|projects|certificates|about)\/[A-Za-z0-9_/-]+$/.test(publicId)||!(resourceType==="image"||resourceType==="raw"))return NextResponse.json({error:"Invalid media reference"},{status:400});
  const result=await cloudinary.uploader.destroy(publicId,{resource_type:resourceType});return NextResponse.json({result:result.result});
 }catch(error){if(error instanceof Error&&error.message==="Unauthorized")return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json({error:"Media delete failed"},{status:503});}
}
