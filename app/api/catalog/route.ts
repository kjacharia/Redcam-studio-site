import { readCatalog } from "../../../lib/catalog";
export const dynamic="force-dynamic";
export async function GET(){return Response.json(await readCatalog(),{headers:{"Cache-Control":"no-store"}});}
