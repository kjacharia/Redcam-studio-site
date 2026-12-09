import { env } from "cloudflare:workers";
import { editor, sameOrigin } from "../../../lib/catalog";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 if(!sameOrigin(request)||!await editor())return Response.json({error:"Studio owner access required."},{status:403});
 const form=await request.formData();const file=form.get("file");
 if(!(file instanceof File)||file.size===0||file.size>64*1024*1024)return Response.json({error:"Choose a photo or MP4 smaller than 64 MB."},{status:400});
 const bytes=await file.arrayBuffer();const b=new Uint8Array(bytes);const ascii=(start:number,end:number)=>String.fromCharCode(...b.slice(start,end));
 const jpeg=b[0]===255&&b[1]===216&&b[2]===255;const png=b[0]===137&&ascii(1,4)==="PNG";const webp=ascii(0,4)==="RIFF"&&ascii(8,12)==="WEBP";const mp4=ascii(4,8)==="ftyp";
 if(!jpeg&&!png&&!webp&&!mp4)return Response.json({error:"Supported formats: JPG, PNG, WebP and MP4."},{status:400});
 const type=mp4?"video/mp4":jpeg?"image/jpeg":png?"image/png":"image/webp";const id=crypto.randomUUID();const key=`portfolio/${id}`;const kind=mp4?"video":"image";
 await env.BUCKET!.put(key,bytes,{httpMetadata:{contentType:type}});
 try{await env.DB!.prepare("INSERT INTO uploads (id,object_key,kind,content_type,filename,bytes,created_at) VALUES (?,?,?,?,?,?,?)").bind(id,key,kind,type,file.name.slice(0,250),file.size,new Date().toISOString()).run();}
 catch(error){await env.BUCKET!.delete(key);throw error;}
 return Response.json({id,kind,src:`/api/media/${id}`,alt:file.name.replace(/\.[^.]+$/,"").slice(0,200),width:0,height:0,originalName:file.name},{status:201});
}
