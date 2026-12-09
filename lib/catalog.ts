import { env } from "cloudflare:workers";
import baseline from "./default-catalog.json";
import { CATEGORIES, type Catalog, type Media } from "./types";
import { getChatGPTUser } from "../app/chatgpt-auth";
export function defaults():Catalog { return structuredClone(baseline) as Catalog; }
export async function readCatalog(key="published"):Promise<Catalog> {
 const row=await env.DB!.prepare("SELECT content, revision FROM catalog_state WHERE key = ?").bind(key).first<{content:string;revision:number}>();
 if(row) return {...JSON.parse(row.content),revision:row.revision};
 if(key==="draft") return readCatalog();
 return defaults();
}
export async function editor(claim=false):Promise<boolean> {
 const user=await getChatGPTUser(); if(!user) return false;
 // Bootstrap is available only behind this Site's owner-private access policy.
 // The first editor identity is then locked for all future editing requests.
 if(claim) await env.DB!.prepare("INSERT OR IGNORE INTO editor_owner (id,user_id) VALUES (1,?)").bind(user.userId).run();
 const owner=await env.DB!.prepare("SELECT user_id FROM editor_owner WHERE id=1").first<{user_id:string}>();
 return owner?.user_id===user.userId;
}
export function sameOrigin(request:Request) { return request.headers.get("origin")===new URL(request.url).origin; }
export function validateCatalog(input:unknown):Catalog {
 const c=input as Catalog;
 const safe=(s:unknown,n:number)=>typeof s==="string"&&s.length<=n;
 const mediaPath=(s:unknown)=>typeof s==="string"&&/^\/(media\/[A-Za-z0-9._-]+|api\/media\/[a-f0-9-]{36})$/.test(s);
 if(!c||!Number.isSafeInteger(c.revision)||!c.settings||!Array.isArray(c.projects)||c.projects.length>300)throw Error("Invalid portfolio.");
 const s=c.settings;
 if(!mediaPath(s.heroVideo)||!mediaPath(s.heroPoster)||!safe(s.about,5000)||!safe(s.karachi,500)||!safe(s.hyderabad,500)||!Array.isArray(s.phones)||s.phones.length!==2||s.phones.some(p=>!/^\+?[\d\s()-]{7,25}$/.test(p)))throw Error("Check the studio details.");
 if(s.categoryLabels && (typeof s.categoryLabels!=="object" || Object.entries(s.categoryLabels).some(([k,v])=>!CATEGORIES.includes(k as typeof CATEGORIES[number])||!safe(v,40)||!(v as string).trim())))throw Error("Check the category names.");
 const seen=new Set<string>();
 for(const p of c.projects){
  if(!safe(p.id,80)||seen.has(p.id)||!CATEGORIES.includes(p.category)||!safe(p.title,200)||!p.title.trim()||!safe(p.description,3000)||typeof p.visible!=="boolean"||!Array.isArray(p.media)||p.media.length>200)throw Error("Check the project details.");
  seen.add(p.id);
  for(const m of p.media){if(!safe(m.id,80)||!["image","video"].includes(m.kind)||!mediaPath(m.src)||(m.poster&&!mediaPath(m.poster))||!safe(m.alt,500)||!Number.isFinite(m.width)||!Number.isFinite(m.height))throw Error("Invalid media.");}
 }
 return {revision:c.revision,settings:s,projects:c.projects};
}
export function mediaIsPublished(c:Catalog,src:string){return c.settings.heroVideo===src||c.settings.heroPoster===src||c.projects.some(p=>p.visible&&p.media.some((m:Media)=>m.src===src||m.poster===src));}
