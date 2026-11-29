import type { MetadataRoute } from "next"
import { connection } from "next/server"
import { readSiteSettings, siteIdentity, siteLocale } from "@/lib/sacms/site"
import { brandColors } from "@/lib/theme/brand"

// /manifest.webmanifest from site-settings: name, description, colors and the
// favicon, so "add to home screen" shows the workspace's brand. Read per
// request like every other page.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  await connection()
  const settings = await readSiteSettings()
  const id = siteIdentity(settings)
  const brand = id.name
  const favicon = id.appleTouchIcon ?? id.favicon
  const c = brandColors(settings)
  return {
    name: brand || undefined,
    short_name: brand ? brand.slice(0, 12) : undefined,
    description: id.tagline || undefined,
    start_url: "/",
    display: "standalone",
    lang: siteLocale(settings),
    background_color: c.background ?? "#ffffff",
    theme_color: c.primary ?? "#171717",
    icons: favicon ? [{ src: favicon, sizes: "any" }] : [],
  }
}
