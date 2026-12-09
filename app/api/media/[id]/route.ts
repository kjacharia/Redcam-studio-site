import { env } from "cloudflare:workers";
import { editor, mediaIsPublished, readCatalog } from "../../../../lib/catalog";
export const dynamic="force-dynamic";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!/^[a-f0-9-]{36}$/.test(id))return new Response(null,{status:404});
 if(!mediaIsPublished(await readCatalog(),`/api/media/${id}`)&&!await editor())return new Response(null,{status:404});
 const row=await env.DB!.prepare("SELECT object_key,content_type,bytes FROM uploads WHERE id=?").bind(id).first<{object_key:string;content_type:string;bytes:number}>();
 if(!row)return new Response(null,{status:404});
 const headers=new Headers({"Content-Type":row.content_type,"Accept-Ranges":"bytes","Cache-Control":"private, max-age=3600","X-Content-Type-Options":"nosniff"});
 const range=request.headers.get("range");let options: {range:{offset:number;length:number}}|undefined;let status=200;
 if(range){const match=/^bytes=(\d*)-(\d*)$/.exec(range);if(!match)return new Response(null,{status:416,headers:{"Content-Range":`bytes */${row.bytes}`}});
  const start=match[1]?Number(match[1]):Math.max(0,row.bytes-Number(match[2]));const end=match[1]?(match[2]?Math.min(Number(match[2]),row.bytes-1):row.bytes-1):row.bytes-1;
  if(start>end||start>=row.bytes)return new Response(null,{status:416,headers:{"Content-Range":`bytes */${row.bytes}`}});
  options={range:{offset:start,length:end-start+1}};headers.set("Content-Range",`bytes ${start}-${end}/${row.bytes}`);headers.set("Content-Length",String(end-start+1));status=206;
 }else headers.set("Content-Length",String(row.bytes));
 const obj=await env.BUCKET!.get(row.object_key,options);if(!obj)return new Response(null,{status:404});return new Response(obj.body,{status,headers});
}
