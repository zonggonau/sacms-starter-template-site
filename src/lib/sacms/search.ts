import "server-only"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { readOptions } from "@/lib/sacms/cache"
import { modules, CONTENT } from "@/lib/config"
import { toErrorMessage } from "@/lib/sacms/content"
import { plainText } from "@/lib/sanitize"

// Site search for /cari: full-text search (the public API's ?search=) over the
// static pages Content Type and every type in SACMS_DETAIL_TYPES. A type that
// does not exist in the workspace is skipped; a failed type is reported, not
// shown as "no results".

type Data = Record<string, unknown>
const text = (v: unknown) => (typeof v === "string" ? v : "")
const SLUG = /^[\w-]{1,200}$/

export interface SearchHit {
  title: string
  summary: string
  href: string
  typeName: string
}

export type SearchResult =
  | { status: "ok"; hits: SearchHit[]; failed: string[] }
  | { status: "error"; message: string }

function hrefFor(type: string, e: Data): string | null {
  const key = SLUG.test(text(e.slug)) ? text(e.slug) : text(e.id)
  if (!key) return null
  // Static pages live at /<slug>; other types at /<type>/<slug>.
  return type === CONTENT.collections.pages ? `/${key}` : `/${type}/${key}`
}

export async function searchSite(query: string, perType = 10): Promise<SearchResult> {
  const q = query.trim().slice(0, 100)
  if (!q) return { status: "ok", hits: [], failed: [] }
  await connection()
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")}.` }

  const types = [...new Set([CONTENT.collections.pages, ...modules().detailTypes])]
  const failed: string[] = []
  const groups = await Promise.all(
    types.map(async (type) => {
      try {
        const res = await setup.client.collection(type).findMany({ search: q, pagination: { page: 1, pageSize: perType } }, readOptions())
        const ct = (res.meta as { contentType?: { name?: unknown } } | undefined)?.contentType
        const typeName = text(ct?.name) || type
        return ((res.data ?? []) as Data[]).flatMap((e) => {
          const href = hrefFor(type, e)
          const title = text(e.title) || text(e.name) || text(e.judul)
          if (!href || !title) return []
          const intro = (e.page_sections ?? e["page-sections"]) as { intro?: { description?: unknown } } | undefined
          const summary = plainText(text(e.summary) || text(e.excerpt) || text(e.description) || text(intro?.intro?.description))
          return [{ title, summary, href, typeName }]
        })
      } catch (err) {
        // 404: this Content Type is not in the workspace. Nothing to search.
        if (err instanceof SaCMSError && err.status === 404 && !/tenant/i.test(err.message)) return []
        failed.push(`${type}: ${toErrorMessage(err)}`)
        return []
      }
    }),
  )
  const hits = groups.flat()
  if (hits.length === 0 && failed.length === types.length) return { status: "error", message: failed.join("; ") }
  return { status: "ok", hits, failed }
}
