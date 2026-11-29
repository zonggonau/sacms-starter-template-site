import "server-only"
import { cache } from "react"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { readOptions } from "@/lib/sacms/cache"
import { modules } from "@/lib/config"
import { toErrorMessage } from "@/lib/sacms/content"

// Public pages for Content Type entries: /<type> and /<type>/<slug>.
// Only the types listed in SACMS_DETAIL_TYPES get pages, so a visitor cannot
// browse every public collection of the workspace by guessing URLs.
// Same three outcomes as content.ts; "empty" ends in notFound() (a real 404).

type Data = Record<string, unknown>

export type EntryResult =
  | { status: "ok"; entry: Data; typeName: string }
  | { status: "empty" }
  | { status: "error"; message: string }

const SLUG = /^[\w-]{1,200}$/

export function isDetailType(type: string): boolean {
  return modules().detailTypes.includes(type)
}

/** Display name of a Content Type, from the API's meta (falls back to the slug). */
function nameOf(meta: unknown, type: string): string {
  const ct = meta && typeof meta === "object" ? (meta as { contentType?: { name?: unknown } }).contentType : undefined
  return typeof ct?.name === "string" && ct.name ? ct.name : type
}

/** One entry by its `slug` field, else by id. Cached per request. */
export const getEntry = cache(async (type: string, slug: string): Promise<EntryResult> => {
  if (!isDetailType(type) || !SLUG.test(slug)) return { status: "empty" }
  await connection()
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")}.` }
  const client = setup.client.collection(type)
  try {
    const res = await client.findMany({ filters: { slug: { $eq: slug } }, pagination: { page: 1, pageSize: 1 } }, readOptions())
    const entry = (res.data ?? [])[0] as Data | undefined
    if (entry) return { status: "ok", entry, typeName: nameOf(res.meta, type) }
  } catch (err) {
    if (err instanceof SaCMSError && err.status === 404 && !/tenant/i.test(err.message)) return { status: "empty" }
    // A Content Type without a `slug` field rejects the filter; try the id.
    if (!(err instanceof SaCMSError && err.status === 400)) return { status: "error", message: toErrorMessage(err) }
  }
  try {
    const res = await client.findOne(slug, undefined, readOptions())
    return res.data ? { status: "ok", entry: res.data as Data, typeName: type } : { status: "empty" }
  } catch (err) {
    if (err instanceof SaCMSError && (err.status === 404 || err.status === 400) && !/tenant/i.test(err.message)) return { status: "empty" }
    return { status: "error", message: toErrorMessage(err) }
  }
})

/** Slugs (or ids) of a type's newest entries, for sitemap.xml. */
export async function entryPaths(type: string, limit = 500): Promise<{ path: string; updatedAt?: string }[]> {
  const setup = getSacms()
  if (!setup.ok || !isDetailType(type)) return []
  try {
    const res = await setup.client.collection(type).findMany({ pagination: { page: 1, pageSize: Math.min(limit, 100) } }, readOptions())
    const out: { path: string; updatedAt?: string }[] = []
    for (const e of (res.data ?? []) as Data[]) {
      const key = typeof e.slug === "string" && SLUG.test(e.slug) ? e.slug : typeof e.id === "string" ? e.id : typeof e._id === "string" ? e._id : ""
      const updatedAt = typeof e.updatedAt === "string" ? e.updatedAt : typeof e.publishedAt === "string" ? e.publishedAt : undefined
      if (key) out.push({ path: `/${type}/${key}`, updatedAt })
    }
    return out
  } catch {
    return []
  }
}
