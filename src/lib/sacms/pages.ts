import "server-only"
import { cache } from "react"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { readOptions } from "@/lib/sacms/cache"
import { CONTENT } from "@/lib/config"
import { toErrorMessage } from "@/lib/sacms/content"

// Static pages: the `pages` Content Type, served at /<slug> (Tentang, Kontak,
// Kebijakan Privasi…). Fields in the default model: title, slug, page_sections
// (the same page-sections Component as the homepage) and seo. An optional
// `summary` field is read when a workspace adds one. A workspace without a
// `pages` Content Type simply has no such pages: every lookup is "empty".

type Data = Record<string, unknown>
const SLUG = /^[\w-]{1,200}$/

export type PageResult =
  | { status: "ok"; page: Data }
  | { status: "empty" }
  | { status: "error"; message: string }

/** SaCMS stores a page_sections field as `page-sections`; read either. */
export function pageSections(page: Data): unknown {
  return page.page_sections ?? page["page-sections"]
}

export const getPage = cache(async (slug: string): Promise<PageResult> => {
  if (!SLUG.test(slug)) return { status: "empty" }
  await connection()
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")}.` }
  try {
    const res = await setup.client
      .collection(CONTENT.collections.pages)
      .findMany({ filters: { slug: { $eq: slug } }, pagination: { page: 1, pageSize: 1 } }, readOptions())
    const page = (res.data ?? [])[0] as Data | undefined
    return page ? { status: "ok", page } : { status: "empty" }
  } catch (err) {
    // 404: no `pages` Content Type in this workspace.
    if (err instanceof SaCMSError && err.status === 404 && !/tenant/i.test(err.message)) return { status: "empty" }
    return { status: "error", message: toErrorMessage(err) }
  }
})

/** Published pages with their content (up to `limit`), e.g. to find the
 * form_keys editors placed on a page. A missing Content Type gives []. */
export async function publishedPages(limit = 100): Promise<Data[]> {
  const setup = getSacms()
  if (!setup.ok) return []
  try {
    const res = await setup.client.collection(CONTENT.collections.pages).findMany({ pagination: { page: 1, pageSize: limit } }, readOptions())
    return (res.data ?? []) as Data[]
  } catch {
    return []
  }
}

/** Every published page slug, for sitemap.xml. */
export async function pagePaths(limit = 100): Promise<{ path: string; updatedAt?: string }[]> {
  const setup = getSacms()
  if (!setup.ok) return []
  try {
    const res = await setup.client.collection(CONTENT.collections.pages).findMany({ pagination: { page: 1, pageSize: limit } }, readOptions())
    return ((res.data ?? []) as Data[]).flatMap((p) => {
      const slug = typeof p.slug === "string" && SLUG.test(p.slug) ? p.slug : ""
      if (!slug) return []
      return [{ path: `/${slug}`, updatedAt: typeof p.updatedAt === "string" ? p.updatedAt : undefined }]
    })
  } catch {
    return []
  }
}
