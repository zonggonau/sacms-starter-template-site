import "server-only"
import { cache } from "react"
import { connection } from "next/server"
import { SaCMSError } from "@sacms/sdk"
import { getSacms } from "@/lib/sacms/client"
import { readOptions } from "@/lib/sacms/cache"
import { CONTENT } from "@/lib/config"

// Every read returns one of three outcomes. Pages must render each one
// differently: "empty" is a real answer (nothing saved yet), "error" means
// the request did not work. Treating an error as empty hides outages.
export type ContentResult<T> =
  | { status: "ok"; data: T }
  | { status: "empty" }
  | { status: "error"; message: string }

export type Item = Record<string, unknown>

function isBlank(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return true
  if (Array.isArray(value)) return value.every(isBlank)
  if (typeof value === "object") return Object.values(value).every(isBlank)
  return false
}

// Keys SaCMS adds to every record. They say nothing about whether an editor
// filled anything in (an unfilled Single Type still has publishedAt/updatedAt).
const SYSTEM_KEYS = new Set(["id", "documentId", "locale", "status", "createdAt", "updatedAt", "publishedAt"])

/** True when a Single Type record has no filled content field (system keys and null values do not count). */
export function isEmptyRecord(data: Item | null | undefined): boolean {
  if (!data) return true
  return Object.entries(data).every(([key, value]) => SYSTEM_KEYS.has(key) || isBlank(value))
}

export function toErrorMessage(err: unknown): string {
  if (err instanceof SaCMSError) {
    // The SDK reports timeouts and network failures as status 0.
    if (err.status === 0) return `Tidak bisa terhubung ke SaCMS: ${err.message}`
    return `SaCMS mengembalikan ${err.status}: ${err.message}`
  }
  return "Tidak bisa terhubung ke SaCMS."
}

/**
 * Reads a Single Type. Pages render on each request (never at build time,
 * when SaCMS may be unreachable) and read SaCMS fresh every time, so a
 * published change shows up at once. cache() shares one read between
 * generateMetadata, the layout and the page of the same request.
 */
export const getSingle = cache(async (slug: string): Promise<ContentResult<Item>> => {
  await connection()
  const setup = getSacms()
  if (!setup.ok) {
    return { status: "error", message: `Konfigurasi belum lengkap: ${setup.missing.join(", ")} (lihat .env.example).` }
  }

  try {
    const res = await setup.client.single(slug).find(readOptions())
    const data = res.data as Item | null | undefined
    if (isEmptyRecord(data)) return { status: "empty" }
    return { status: "ok", data: data as Item }
  } catch (err) {
    // 404 "Single type '<slug>' not found": this workspace has no such Single
    // Type. That is "nothing yet", not an outage. A 404 "Tenant not found" is
    // a misconfigured SACMS_TENANT and must surface as an error.
    if (err instanceof SaCMSError && err.status === 404) {
      if (/tenant/i.test(err.message)) {
        return { status: "error", message: `Workspace "${setup.env.tenant}" tidak ditemukan. Periksa SACMS_TENANT.` }
      }
      return { status: "empty" }
    }
    return { status: "error", message: toErrorMessage(err) }
  }
})

export function getHomepage() {
  return getSingle(CONTENT.singles.homepage)
}

export function getSiteSettings() {
  return getSingle(CONTENT.singles.siteSettings)
}

export function fieldText(item: Item, field: string): string {
  const value = item[field]
  return typeof value === "string" ? value : ""
}

// Media fields can come back as a plain URL or as an object that has one.
export function mediaUrl(value: unknown): string | null {
  if (typeof value === "string" && value.length > 0) return value
  if (value && typeof value === "object" && "url" in value) {
    const url = (value as { url?: unknown }).url
    if (typeof url === "string" && url.length > 0) return url
  }
  return null
}
