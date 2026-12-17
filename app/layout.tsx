import type { Metadata } from "next";
import "@fontsource/oswald/400.css";
import "@fontsource/oswald/500.css";
import "./globals.css";
import { PAGE_SEO, SITE_NAME, SITE_URL, STRUCTURED_DATA } from "../lib/seo";
export const metadata: Metadata={metadataBase:new URL(SITE_URL),title:{default:PAGE_SEO.home.title,template:`%s | ${SITE_NAME}`},description:PAGE_SEO.home.description,applicationName:SITE_NAME,icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(STRUCTURED_DATA).replace(/</g,"\\u003c")}}/></body></html>;}
