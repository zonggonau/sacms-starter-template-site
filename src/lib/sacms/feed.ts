import "server-only"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { readOptions } from "@/lib/sacms/cache"
import { modules } from "@/lib/config"
import { mediaUrl, toErrorMessage } from "@/lib/sacms/content"
import { plainText } from "@/lib/sanitize"

// Reads a "collection-feed" Component: a list block (article-grid,
// product-grid, events-section, directory-section, document-library,
// starter-latest-posts) can list entries from one of the workspace's Content
// Types instead of hand-picked items. Same three outcomes as content.ts:
// ok, empty, error. "manual" means the block uses its own items.

export interface FeedItem {
  title: string
  summary: string
  image: string | null
  date: string
  href: string | null
}

export interface FeedPage {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type FeedResult =
  | { status: "manual" }
  | { status: "ok"; items: FeedItem[]; page: FeedPage; typeName: string }
  | { status: "empty" }
  | { status: "error"; message: string }

/** What the visitor asked for through the block's filter bar and pagination. */
export interface FeedQuery {
  search?: string
  /** field slug → exact value */
  filters?: Record<string, string>
  page?: number
  pageSize?: number
}

type Data = Record<string, unknown>
const str = (v: unknown) => (typeof v === "string" ? v : "")
export const FIELD_SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/
/** Field names: slugs, plus camelCase system fields such as publishedAt. */
export const FIELD_NAME = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/

function fieldValue(entry: Data, field: string, fallbacks: string[]): unknown {
  for (const key of [field, ...fallbacks]) {
    if (key && FIELD_NAME.test(key) && entry[key] != null && entry[key] !== "") return entry[key]
  }
  return undefined
}

/** detail_path "/artikel" → "/artikel/<slug>"; "/produk/{slug}" → filled in. */
export function detailHref(path: string, slug: string): string | null {
  if (!slug || !/^[\w-]+$/.test(slug)) return null
  const base = path.trim()
  if (!base.startsWith("/") || base.startsWith("//")) return null
  return base.includes("{slug}") ? base.replace("{slug}", slug) : `${base.replace(/\/+$/, "")}/${slug}`
}

export function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v)
  return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback
}

export async function loadFeed(value: unknown, query: FeedQuery = {}): Promise<FeedResult> {
  const feed = value && typeof value === "object" ? (value as Data) : {}
  if (feed.mode !== "collection") return { status: "manual" }
  const slug = str(feed.collection_slug).trim()
  if (!FIELD_SLUG.test(slug)) return { status: "error", message: `Sumber koleksi tidak valid: "${slug}".` }

  await connection()
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")}.` }

  const pageSize = query.pageSize ?? clampInt(feed.limit, 1, 50, 6)
  const page = query.page ?? 1
  const sortField = str(feed.sort_field)
  const sort = FIELD_NAME.test(sortField) ? `${sortField}:${feed.sort_direction === "asc" ? "asc" : "desc"}` : undefined
  const filters: Record<string, { $eq: string }> = {}
  for (const [field, val] of Object.entries(query.filters ?? {})) {
    if (FIELD_NAME.test(field) && val) filters[field] = { $eq: val }
  }
  const search = query.search?.trim().slice(0, 100)

  try {
    const res = await setup.client.collection(slug).findMany(
      {
        pagination: { page, pageSize },
        ...(sort ? { sort } : {}),
        ...(Object.keys(filters).length ? { filters } : {}),
        ...(search ? { search } : {}),
      },
      readOptions(),
    )
    const entries = (res.data ?? []) as Data[]
    if (entries.length === 0) return { status: "empty" }
    const meta = res.meta?.pagination
    const ct = (res.meta as { contentType?: { name?: unknown } } | undefined)?.contentType
    return {
      status: "ok",
      typeName: typeof ct?.name === "string" && ct.name ? ct.name : slug,
      page: {
        page: meta?.page ?? page,
        pageSize: meta?.pageSize ?? pageSize,
        total: meta?.total ?? entries.length,
        totalPages: Math.max(1, meta?.totalPages ?? 1),
      },
      items: entries.map((e) => {
        const entrySlug = str(fieldValue(e, str(feed.slug_field), ["slug"]))
        return {
          title: str(fieldValue(e, str(feed.title_field), ["title", "name", "judul"])),
          summary: plainText(fieldValue(e, str(feed.summary_field), ["summary", "excerpt", "description", "deskripsi"])),
          image: mediaUrl(fieldValue(e, str(feed.image_field), ["image", "cover"])) ?? null,
          date: str(fieldValue(e, str(feed.date_field), ["publishedAt"])),
          href: str(feed.detail_path)
            ? detailHref(str(feed.detail_path), entrySlug || str(e.id ?? e._id))
            : modules().detailTypes.includes(slug)
              ? detailHref(`/${slug}`, entrySlug || str(e.id ?? e._id))
              : null,
        }
      }),
    }
  } catch (err) {
    // 404: the Content Type does not exist in this workspace → nothing yet.
    if (err instanceof SaCMSError && err.status === 404 && !/tenant/i.test(err.message)) return { status: "empty" }
    return { status: "error", message: toErrorMessage(err) }
  }
}

/** The same search / filters / pagination applied to hand-picked items. */
export function filterManual(items: Data[], query: FeedQuery): { items: Data[]; page: FeedPage } {
  const needle = query.search?.trim().toLowerCase() ?? ""
  const filtered = items.filter((item) => {
    for (const [field, val] of Object.entries(query.filters ?? {})) {
      if (val && str(item[field]) !== val) return false
    }
    if (!needle) return true
    return Object.values(item).some((v) => typeof v === "string" && v.replace(/<[^>]*>/g, "").toLowerCase().includes(needle))
  })
  const pageSize = query.pageSize ?? (filtered.length || 1)
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const page = Math.min(query.page ?? 1, totalPages)
  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    page: { page, pageSize, total: filtered.length, totalPages },
  }
}
