import "server-only"
import { cache } from "react"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { toErrorMessage } from "@/lib/sacms/content"
import { entryTitle } from "@/components/dashboard/entry-title"

// Every Content Type (collection) in the workspace, found at runtime from the
// workspace's OpenAPI spec (GET /api/public/<tenant>/openapi.json): each
// collection has a "/content/<slug>" path, and its create request names the
// "<Type>Input" schema with the fields an entry can be written with. Single
// Types ("/single/…") are skipped. Used by the member dashboard, so a new
// collection, or a new field, shows up there without a code or env change.
//
// The dashboard always reads fresh (no-store): an editor must see what they
// just saved, whatever SACMS_CACHE says for the public pages.

type Data = Record<string, unknown>
const FRESH = { cache: "no-store" as const }

export type Read<T> = { status: "ok"; data: T } | { status: "empty" } | { status: "error"; message: string }

export interface CollectionInfo {
  /** REST slug, e.g. "blog". */
  slug: string
  /** Display name from SaCMS (meta.contentType.name), else the slug. */
  name: string
  /** Published plus draft entries. */
  total: number
  published: number
  draft: number
}

export type FieldKind = "text" | "textarea" | "integer" | "number" | "boolean" | "select" | "date" | "datetime" | "relation"

export interface FieldDef {
  name: string
  label: string
  kind: FieldKind
  required: boolean
  options?: string[]
  /** Relation fields: the collection the entries are picked from. */
  target?: string
  choices?: { value: string; label: string }[]
}

/** Entry statuses a list can filter on. The API takes one status per request:
 * openapi.json lists "ALL", but the server answers 400 "Invalid content
 * status" to it (docs/platform-issues.md). */
export const STATUS_FILTERS = ["PUBLISHED", "DRAFT"] as const
export type StatusFilter = (typeof STATUS_FILTERS)[number]

const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/
const FIELD = /^[A-Za-z_][A-Za-z0-9_-]{0,63}$/
const PATH = /^\/content\/([a-z0-9][a-z0-9_-]{0,63})$/

interface SchemaProp {
  type?: string
  format?: string
  enum?: unknown[]
  description?: string
  $ref?: string
}
interface Schema {
  properties?: Record<string, SchemaProp>
  required?: string[]
}
interface Spec {
  paths?: Record<string, { post?: { requestBody?: { content?: Record<string, { schema?: { properties?: { data?: { $ref?: string } } } }> } } }>
  components?: { schemas?: Record<string, Schema> }
}

const getSpec = cache(async (): Promise<Read<Spec>> => {
  await connection()
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")} (lihat .env.example).` }
  try {
    const spec = await setup.client.request<Spec>(`/api/public/${setup.env.tenant}/openapi.json`, {}, FRESH)
    return { status: "ok", data: spec }
  } catch (err) {
    return { status: "error", message: toErrorMessage(err) }
  }
})

// Fields whose text is usually long: shown as a textarea.
const LONG = /content|body|desc|deskripsi|konten|isi|text|summary|ringkasan|excerpt|message|pesan|bio|about|tentang|alamat|address|note|catatan/i

function fieldKind(name: string, p: SchemaProp): FieldKind | null {
  if (p.$ref) return null
  if (p.enum?.length && p.enum.every((v) => typeof v === "string")) return "select"
  switch (p.type) {
    case "string":
      if (p.format === "date") return "date"
      if (p.format === "date-time") return "datetime"
      return LONG.test(name) || LONG.test(p.description ?? "") ? "textarea" : "text"
    case "integer":
      return "integer"
    case "number":
      return "number"
    case "boolean":
      return "boolean"
    default:
      // Objects, lists, media and relations are kept as they are on update.
      return null
  }
}

// openapi.json shows a relation only as an object, without its target, so the
// target is the collection named like the field ("kategori" → "categori").
const relationKey = (name: string) => name.toLowerCase().replace(/[_-]/g, "").replace(/k/g, "c").replace(/s$/, "")

function relationTarget(spec: Spec, name: string, p: SchemaProp): string | undefined {
  if (p.type !== "object" && p.type !== "array") return undefined
  return Object.keys(spec.paths ?? {})
    .flatMap((path) => PATH.exec(path)?.[1] ?? [])
    .find((slug) => relationKey(slug) === relationKey(name))
}

/** Fills the choices of relation fields with the target's entries (first 100 per status). */
export async function withChoices(fields: FieldDef[]): Promise<Read<FieldDef[]>> {
  try {
    const data = await Promise.all(
      fields.map(async (f): Promise<FieldDef> => {
        if (!f.target) return f
        const pages = await Promise.all(STATUS_FILTERS.map((status) => findMany(f.target!, 1, 100, status)))
        const choices = pages.flatMap((res) =>
          ((res.data ?? []) as Data[]).map((entry) => ({ value: String(entry.id), label: entryTitle(entry) + (entry.status === "DRAFT" ? " (draf)" : "") })),
        )
        return { ...f, choices: choices.sort((a, b) => a.label.localeCompare(b.label, "id")) }
      }),
    )
    return { status: "ok", data }
  } catch (err) {
    return { status: "error", message: toErrorMessage(err) }
  }
}

/** The writable fields of a collection, in schema order, plus every field the input schema lists. */
export async function collectionFields(slug: string): Promise<Read<{ fields: FieldDef[]; inputFields: string[] }>> {
  const spec = await getSpec()
  if (spec.status !== "ok") return spec
  const ref = spec.data.paths?.[`/content/${slug}`]?.post?.requestBody?.content?.["application/json"]?.schema?.properties?.data?.$ref
  const schema = ref ? spec.data.components?.schemas?.[ref.split("/").pop() ?? ""] : undefined
  if (!schema?.properties) return { status: "empty" }
  const required = new Set(schema.required ?? [])
  const inputFields = Object.keys(schema.properties).filter((n) => FIELD.test(n))
  const fields = inputFields.flatMap((name): FieldDef[] => {
    const prop = schema.properties![name]!
    const target = relationTarget(spec.data, name, prop)
    const kind = target ? "relation" : fieldKind(name, prop)
    if (!kind) return []
    const label = prop.description && prop.description !== name ? prop.description : name.replace(/[_-]+/g, " ")
    return [{ name, label: label[0]!.toUpperCase() + label.slice(1), kind, required: required.has(name), ...(kind === "select" ? { options: prop.enum as string[] } : {}), ...(target ? { target } : {}) }]
  })
  return { status: "ok", data: { fields, inputFields } }
}

async function findMany(slug: string, page: number, pageSize: number, status: StatusFilter) {
  const setup = getSacms()
  if (!setup.ok) throw new Error(`Konfigurasi belum lengkap: ${setup.missing.join(", ")}.`)
  return setup.client.collection(slug).findMany({ pagination: { page, pageSize }, sort: "updatedAt:desc", status }, FRESH)
}

/** All collections in the workspace with their entry counts. */
export const listCollections = cache(async (): Promise<Read<CollectionInfo[]>> => {
  const spec = await getSpec()
  if (spec.status !== "ok") return spec
  const slugs = Object.keys(spec.data.paths ?? {}).flatMap((p) => PATH.exec(p)?.[1] ?? [])
  if (!slugs.length) return { status: "empty" }
  try {
    const found = await Promise.all(
      slugs.map(async (slug): Promise<CollectionInfo> => {
        const [pub, draft] = await Promise.all([findMany(slug, 1, 1, "PUBLISHED"), findMany(slug, 1, 1, "DRAFT")])
        const published = Number(pub.meta?.pagination?.total) || 0
        const drafts = Number(draft.meta?.pagination?.total) || 0
        return { slug, name: pub.meta?.contentType?.name || slug, total: published + drafts, published, draft: drafts }
      }),
    )
    return { status: "ok", data: found.sort((a, b) => a.name.localeCompare(b.name, "id")) }
  } catch (err) {
    return { status: "error", message: toErrorMessage(err) }
  }
})

/** The collection with this slug, or null when the workspace has none. */
export async function findCollection(slug: string): Promise<Read<CollectionInfo>> {
  if (!SLUG.test(slug)) return { status: "empty" }
  const all = await listCollections()
  if (all.status !== "ok") return all
  const found = all.data.find((c) => c.slug === slug)
  return found ? { status: "ok", data: found } : { status: "empty" }
}

export interface EntryPage {
  collection: CollectionInfo
  entries: Data[]
  page: number
  total: number
  totalPages: number
}

/** One page of a collection's entries in the given status. "empty" = unknown slug. */
export async function listEntries(slug: string, page: number, status: StatusFilter, pageSize = 20): Promise<Read<EntryPage>> {
  const found = await findCollection(slug)
  if (found.status !== "ok") return found
  try {
    const res = await findMany(slug, page, pageSize, status)
    const total = Number(res.meta?.pagination?.total) || 0
    return {
      status: "ok",
      data: {
        collection: found.data,
        entries: (res.data ?? []) as Data[],
        page,
        total,
        totalPages: Math.max(1, Number(res.meta?.pagination?.totalPages) || Math.ceil(total / pageSize)),
      },
    }
  } catch (err) {
    return { status: "error", message: toErrorMessage(err) }
  }
}

/** One entry in any status. "empty" = no such entry. */
export async function getEntry(slug: string, id: string): Promise<Read<Data>> {
  if (!SLUG.test(slug) || !/^[\w-]{1,100}$/.test(id)) return { status: "empty" }
  const setup = getSacms()
  if (!setup.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")}.` }
  try {
    const res = await setup.client.collection(slug).findOne(id, undefined, FRESH)
    const data = (res as { data?: Data }).data
    return data ? { status: "ok", data } : { status: "empty" }
  } catch (err) {
    if (err instanceof SaCMSError && err.status === 404) return { status: "empty" }
    return { status: "error", message: toErrorMessage(err) }
  }
}
