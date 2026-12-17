import Portfolio from "./portfolio";
import {readCatalog} from "../lib/catalog";
import {pageMetadata} from "../lib/seo";
export const dynamic="force-dynamic";
export const metadata=pageMetadata("home");
export default async function Home(){return <Portfolio catalog={await readCatalog()}/>;}
