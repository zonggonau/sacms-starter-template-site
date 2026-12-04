import type { MetadataRoute } from "next"
import { connection } from "next/server"
import { readSiteSettings, resolveSiteUrl } from "@/lib/sacms/site"

// /robots.txt. Account and auth pages are kept out of search engines.
// Rendered per request so SITE_URL / site-settings → site_url is read at
// runtime, not frozen at build.
export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection()
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/account", "/login", "/register"] },
    sitemap: `${resolveSiteUrl(await readSiteSettings())}/sitemap.xml`,
  }
}
