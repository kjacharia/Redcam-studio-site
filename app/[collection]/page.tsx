import Portfolio from "../portfolio";
import {readCatalog} from "../../lib/catalog";
import {CATEGORIES,type Category} from "../../lib/types";
import {notFound,redirect} from "next/navigation";
import {PAGE_SEO,pageMetadata} from "../../lib/seo";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{collection:string}>}){const {collection}=await params;const name=collection==="commercial"?"fashion":collection;return name in PAGE_SEO?pageMetadata(name as keyof typeof PAGE_SEO):{title:"Page not found",robots:{index:false}};}
export default async function Collection({params}:{params:Promise<{collection:string}>}){const {collection}=await params;if(collection==="commercial")redirect("/fashion");if(![...CATEGORIES,"about","contact"].includes(collection as Category))notFound();return <Portfolio catalog={await readCatalog()} view={collection as Category|"about"|"contact"}/>;}
