import "server-only"
import { cache } from "react"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { readOptions } from "@/lib/sacms/cache"
import { toErrorMessage } from "@/lib/sacms/content"
import { AGENCY_TYPES, DEFAULT_TIME_ZONE, byFeatured, byOrder, relationIds } from "@/lib/agency/format"

// Reads for the agency Content Types. Same three outcomes as
// lib/sacms/content.ts: ok, empty, error. A 404 for the Content Type means
// "not created in this workspace" → empty, never an error page.

export type Data = Record<string, unknown>

export type ListResult =
  | { status: "ok"; items: Data[]; page: number; totalPages: number; total: number }
  | { status: "empty" }
  | { status: "error"; message: string }

export type OneResult =
  | { status: "ok"; entry: Data }
  | { status: "empty" }
  | { status: "error"; message: string }

const SLUG = /^[\w-]{1,200}$/
const FIELD = /^[a-z][a-z0-9_-]{0,63}$/

/** Time zone for dates on the site: SITE_TIME_ZONE, else WIT (Papua Tengah). */
export function siteTimeZone(): string {
  const tz = process.env.SITE_TIME_ZONE?.trim() ?? ""
  if (!tz) return DEFAULT_TIME_ZONE
  try {
    new Intl.DateTimeFormat("id-ID", { timeZone: tz })
    return tz
  } catch {
    return DEFAULT_TIME_ZONE
  }
}

interface ListQuery {
  page?: number
  pageSize?: number
  sort?: string
  /** field → exact value */
  where?: Record<string, string | number>
  populate?: string[]
}

function notThere(err: unknown): boolean {
  return err instanceof SaCMSError && err.status === 404 && !/tenant/i.test(err.message)
}

export async function list(type: string, q: ListQuery = {}): Promise<ListResult> {
  await connection()
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")}.` }
  const filters: Record<string, { $eq: string | number }> = {}
  for (const [k, v] of Object.entries(q.where ?? {})) if (FIELD.test(k) && v !== "") filters[k] = { $eq: v }
  const page = Math.max(1, Math.min(500, Math.round(q.page ?? 1)))
  const pageSize = Math.max(1, Math.min(100, Math.round(q.pageSize ?? 50)))
  try {
    const res = await setup.client.collection(type).findMany(
      {
        pagination: { page, pageSize },
        ...(q.sort ? { sort: q.sort } : {}),
        ...(Object.keys(filters).length ? { filters } : {}),
        ...(q.populate?.length ? { populate: q.populate } : {}),
      },
      readOptions(),
    )
    const items = (res.data ?? []) as Data[]
    if (items.length === 0) return { status: "empty" }
    const meta = res.meta?.pagination
    return { status: "ok", items, page: meta?.page ?? page, totalPages: Math.max(1, meta?.totalPages ?? 1), total: meta?.total ?? items.length }
  } catch (err) {
    if (notThere(err)) return { status: "empty" }
    return { status: "error", message: toErrorMessage(err) }
  }
}

async function bySlug(type: string, slug: string, populate?: string[]): Promise<OneResult> {
  if (!SLUG.test(slug)) return { status: "empty" }
  const res = await list(type, { where: { slug }, pageSize: 1, populate })
  if (res.status !== "ok") return res
  return { status: "ok", entry: res.items[0] }
}

function sorted(res: ListResult, sort: (items: Data[]) => Data[]): ListResult {
  return res.status === "ok" ? { ...res, items: sort(res.items) } : res
}

function only(res: ListResult, keep: (e: Data) => boolean): ListResult {
  if (res.status !== "ok") return res
  const items = res.items.filter(keep)
  return items.length ? { ...res, items, total: items.length, totalPages: 1, page: 1 } : { status: "empty" }
}

/** id of an entry (row id, else documentId). */
export function entryId(e: Data): string {
  return typeof e.id === "string" ? e.id : typeof e.documentId === "string" ? e.documentId : ""
}

// Services and team: small sets, read whole and sorted by `order`.
export const listServices = cache(async () => sorted(await list(AGENCY_TYPES.services, { pageSize: 50 }), byOrder))
export const getService = cache((slug: string) => bySlug(AGENCY_TYPES.services, slug))

export const listTeam = cache(async () => sorted(await list(AGENCY_TYPES.team, { pageSize: 100 }), byOrder))

// Projects: read whole (an agency shows tens, not thousands) so the sector and
// location filters and the service relation work together.
export const listProjects = cache(async () => sorted(await list(AGENCY_TYPES.projects, { pageSize: 100, populate: ["services"] }), byFeatured))
export const getProject = cache((slug: string) => bySlug(AGENCY_TYPES.projects, slug, ["services"]))
export async function projectsWith(q: { sector?: string; location?: string; serviceId?: string }): Promise<ListResult> {
  return only(await listProjects(), (p) =>
    (!q.sector || p.sector === q.sector) &&
    (!q.location || p.location === q.location) &&
    (!q.serviceId || relationIds(p.services).includes(q.serviceId)),
  )
}

export const listInsights = cache((page: number, category?: string, pageSize = 9) =>
  list(AGENCY_TYPES.insights, { page, pageSize, sort: "published_date:desc", where: category ? { category } : undefined, populate: ["author"] }),
)
export const getInsight = cache((slug: string) => bySlug(AGENCY_TYPES.insights, slug, ["author"]))

export const listJobs = cache(async () => list(AGENCY_TYPES.jobs, { pageSize: 50, sort: "deadline:asc" }))
export const getJob = cache((slug: string) => bySlug(AGENCY_TYPES.jobs, slug))
