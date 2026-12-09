import type { Metadata } from "next";
import "@fontsource/oswald/400.css";
import "@fontsource/oswald/500.css";
import "./globals.css";
export const metadata: Metadata={title:"RedCam Studio — Photography & Film",description:"Photography and films by RedCam Studio. Explore fashion, documentaries, weddings, portraits and events. Karachi and Hyderabad, Pakistan.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
