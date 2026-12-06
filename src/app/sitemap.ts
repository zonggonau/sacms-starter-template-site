import type { MetadataRoute } from "next"
import { connection } from "next/server"
import { readSiteSettings, resolveSiteUrl } from "@/lib/sacms/site"
import { modules } from "@/lib/config"
import { entryPaths } from "@/lib/sacms/entries"
import { pagePaths } from "@/lib/sacms/pages"

// /sitemap.xml: the homepage, the static pages, plus a list page and the newest entries of each
// Content Type in SACMS_DETAIL_TYPES. Rendered per request so SITE_URL and the
// entries are read at runtime, not frozen at build.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection()
  const base = resolveSiteUrl(await readSiteSettings())
  const out: MetadataRoute.Sitemap = [{ url: `${base}/`, changeFrequency: "daily", priority: 1 }]
  for (const p of await pagePaths()) {
    out.push({ url: `${base}${p.path}`, ...(p.updatedAt ? { lastModified: p.updatedAt } : {}), priority: 0.7 })
  }
  // Agency template: pages with fixed routes outside the detail types.
  for (const path of ["/tim", "/mulai-proyek"]) out.push({ url: `${base}${path}`, changeFrequency: "weekly", priority: 0.8 })
  const types = modules().detailTypes
  const entries = await Promise.all(types.map((t) => entryPaths(t)))
  types.forEach((type, i) => {
    out.push({ url: `${base}/${type}`, changeFrequency: "daily", priority: 0.8 })
    for (const e of entries[i]) {
      out.push({ url: `${base}${e.path}`, ...(e.updatedAt ? { lastModified: e.updatedAt } : {}), priority: 0.6 })
    }
  })
  return out
}
