import type { Metadata } from "next";
import type { Category } from "./types";

// The domain the studio's Google Business Profiles link to. Canonical URLs,
// the sitemap and structured data all point here.
export const SITE_URL = "https://studioredcam.com";
export const SITE_NAME = "RedCam Studio";

type PageSeo = { title: string; description: string };

export const PAGE_SEO: Record<Category | "home" | "about" | "contact", PageSeo> = {
 home: {
  title: "RedCam Studio | Photography & Film Studio in Karachi and Hyderabad",
  description: "RedCam Studio is a photography and videography studio in DHA Karachi and Jamshoro Road, Hyderabad. Wedding, fashion, portrait, event and documentary shoots across Pakistan.",
 },
 weddings: {
  title: "Wedding Photographer & Wedding Films in Karachi and Hyderabad | RedCam Studio",
  description: "Wedding photography and cinematic wedding films for mehndi, barat, nikkah and walima in Karachi and Hyderabad. See RedCam Studio's wedding portfolio.",
 },
 fashion: {
  title: "Fashion Photography & Brand Shoots in Karachi | RedCam Studio",
  description: "Fashion, lookbook and brand campaign photography and films from RedCam Studio, a fully equipped studio in Zamzama, DHA Karachi.",
 },
 portraits: {
  title: "Portrait Photography in Karachi and Hyderabad | RedCam Studio",
  description: "Professional portraits, headshots and personal shoots at RedCam Studio's Karachi and Hyderabad branches.",
 },
 events: {
  title: "Event Photography & Videography in Karachi | RedCam Studio",
  description: "Corporate events, launches, concerts and private celebrations photographed and filmed by RedCam Studio across Karachi, Hyderabad and Pakistan.",
 },
 documentaries: {
  title: "Documentary Filmmaking in Pakistan | RedCam Studio",
  description: "Documentary and long-form film commissions by RedCam Studio, a Karachi and Hyderabad production studio working across Pakistan.",
 },
 about: {
  title: "About RedCam Studio | Photography & Film Studio in Karachi",
  description: "RedCam Studio is run by photographer and filmmaker Satish Malani, with studios in DHA Karachi and Hyderabad and a team working across Pakistan.",
 },
 contact: {
  title: "Contact RedCam Studio | Karachi and Hyderabad Branches",
  description: "Call or WhatsApp RedCam Studio to book a shoot. Studios at Zamzama Commercial, DHA Phase 5 Karachi and Royal Enclave, Main Jamshoro Road, Hyderabad.",
 },
};

export function pageMetadata(key: keyof typeof PAGE_SEO): Metadata {
 const { title, description } = PAGE_SEO[key];
 const path = key === "home" ? "/" : `/${key}`;
 return {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website", locale: "en_PK", images: [{ url: "/media/A52-poster.webp" }] },
  twitter: { card: "summary_large_image", title, description },
 };
}

const sameAs = [
 "https://www.instagram.com/redcam.studio/",
 "https://www.facebook.com/redcam.studio22",
 "https://www.youtube.com/@redcamstudio22",
 "https://www.tiktok.com/@redcamstudio",
 "https://twitter.com/redcam_studio",
];

// Matches the Google Business Profiles. Keep these in sync with Google.
const branch = (id: string, name: string, address: Record<string, string>, geo: [number, number], phone: string) => ({
 "@type": ["PhotographyBusiness", "LocalBusiness"],
 "@id": `${SITE_URL}/#${id}`,
 name,
 url: `${SITE_URL}/contact`,
 image: `${SITE_URL}/media/A52-poster.webp`,
 logo: `${SITE_URL}/media/logo.png`,
 telephone: phone,
 priceRange: "$$",
 address: { "@type": "PostalAddress", addressCountry: "PK", addressRegion: "Sindh", ...address },
 geo: { "@type": "GeoCoordinates", latitude: geo[0], longitude: geo[1] },
 parentOrganization: { "@id": `${SITE_URL}/#organization` },
 sameAs,
});

export const STRUCTURED_DATA = {
 "@context": "https://schema.org",
 "@graph": [
  {
   "@type": "Organization",
   "@id": `${SITE_URL}/#organization`,
   name: SITE_NAME,
   url: SITE_URL,
   logo: `${SITE_URL}/media/logo.png`,
   founder: { "@type": "Person", name: "Satish Malani" },
   areaServed: "Pakistan",
   sameAs,
  },
  { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, publisher: { "@id": `${SITE_URL}/#organization` } },
  branch("karachi", "RedCam Studio Karachi", { streetAddress: "Office 105, Building 3-C, 7th East Street, Zamzama Commercial Area, DHA Phase 5", addressLocality: "Karachi", postalCode: "75500" }, [24.8180812, 67.0406131], "+92 344 0037373"),
  branch("hyderabad", "RedCam Studio Hyderabad", { streetAddress: "Office 1, First Floor, Royal Enclave, Main Jamshoro Road", addressLocality: "Hyderabad" }, [25.4196697, 68.3458021], "+92 344 0037373"),
 ],
};
