import { env } from "cloudflare:workers";
import { editor, readCatalog, sameOrigin, validateCatalog } from "../../../lib/catalog";
export const dynamic="force-dynamic";
export async function GET(){
 if(!await editor(true))return Response.json({error:"Studio owner access required."},{status:403});
 return Response.json(await readCatalog("draft"),{headers:{"Cache-Control":"no-store"}});
}
export async function POST(request:Request){
 if(!sameOrigin(request)||!await editor())return Response.json({error:"Studio owner access required."},{status:403});
 try{
  const body=await request.json() as {action?:string;catalog?:unknown;revision?:number};const now=new Date().toISOString();
  if(body.action==="save"){
   const c=validateCatalog(body.catalog);
   const current=await readCatalog("draft");
   if(c.revision!==current.revision)return Response.json({error:"The draft changed in another window. Reload before saving."},{status:409});
   const next=c.revision+1;c.revision=next;
   const row=await env.DB!.prepare("INSERT INTO catalog_state (key,content,revision,updated_at) VALUES ('draft',?,?,?) ON CONFLICT(key) DO UPDATE SET content=excluded.content,revision=excluded.revision,updated_at=excluded.updated_at WHERE catalog_state.revision=? RETURNING revision").bind(JSON.stringify(c),next,now,next-1).first();
   if(!row)return Response.json({error:"The draft changed in another window. Reload before saving."},{status:409});
   return Response.json(c);
  }
  if(body.action==="publish"){
   const c=await readCatalog("draft");if(body.revision!==c.revision)return Response.json({error:"Save and preview your latest draft first."},{status:409});
   await env.DB!.prepare("INSERT INTO catalog_state (key,content,revision,updated_at) VALUES ('published',?,?,?) ON CONFLICT(key) DO UPDATE SET content=excluded.content,revision=excluded.revision,updated_at=excluded.updated_at").bind(JSON.stringify(c),c.revision,now).run();
   return Response.json({ok:true,revision:c.revision});
  }
  return Response.json({error:"Unknown action."},{status:400});
 }catch(error){return Response.json({error:error instanceof Error?error.message:"Could not save the portfolio."},{status:400});}
}
