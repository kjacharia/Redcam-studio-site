import Portfolio from "./portfolio";
import {readCatalog} from "../lib/catalog";
export const dynamic="force-dynamic";
export default async function Home(){return <Portfolio catalog={await readCatalog()}/>;}
