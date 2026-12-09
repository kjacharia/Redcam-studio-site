import Portfolio from "../portfolio";
import {readCatalog} from "../../lib/catalog";
import {CATEGORIES,type Category} from "../../lib/types";
import {notFound,redirect} from "next/navigation";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{collection:string}>}){const {collection}=await params;const name=collection==="commercial"?"fashion":collection;return {title:`${name.charAt(0).toUpperCase()+name.slice(1)} — RedCam Studio`};}
export default async function Collection({params}:{params:Promise<{collection:string}>}){const {collection}=await params;if(collection==="commercial")redirect("/fashion");if(![...CATEGORIES,"about","contact"].includes(collection as Category))notFound();return <Portfolio catalog={await readCatalog()} view={collection as Category|"about"|"contact"}/>;}
