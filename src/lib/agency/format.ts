// Pure helpers for the agency template (no server-only imports, so
// test/agency.test.ts can load this file directly).

type Data = Record<string, unknown>

const str = (v: unknown) => (typeof v === "string" ? v : "")

/** The Content Types this template reads. Each public one has its own route at /<slug>. */
export const AGENCY_TYPES = {
  services: "layanan",
  projects: "portofolio",
  team: "tim",
  insights: "wawasan",
  jobs: "lowongan",
  requests: "permintaan-proyek",
} as const

/** Types with public list + detail pages (sitemap.xml and /cari use these). */
export const AGENCY_DETAIL_TYPES = [AGENCY_TYPES.services, AGENCY_TYPES.projects, AGENCY_TYPES.insights, AGENCY_TYPES.jobs]

/** Default time zone for dates (override with SITE_TIME_ZONE). Papua Tengah is WIT. */
export const DEFAULT_TIME_ZONE = "Asia/Jayapura"

export type Option = { value: string; label: string }
const opts = (pairs: [string, string][]): Option[] => pairs.map(([value, label]) => ({ value, label }))

// Select choices, mirrored from the Schema Template (same values, same labels).
export const SECTOR = opts([["pemerintahan", "Pemerintahan"], ["pariwisata", "Pariwisata & budaya"], ["umkm", "UMKM & koperasi"], ["pendidikan", "Pendidikan"], ["kesehatan", "Kesehatan"], ["lsm", "LSM & komunitas"], ["korporasi", "Korporasi"]])
export const LOCATION = opts([["nabire", "Nabire"], ["mimika", "Mimika (Timika)"], ["paniai", "Paniai"], ["dogiyai", "Dogiyai"], ["deiyai", "Deiyai"], ["intan-jaya", "Intan Jaya"], ["puncak", "Puncak"], ["puncak-jaya", "Puncak Jaya"], ["luar-papua-tengah", "Luar Papua Tengah"]])
export const DIVISION = opts([["kepemimpinan", "Kepemimpinan"], ["strategi", "Strategi & riset"], ["desain", "Desain"], ["teknologi", "Teknologi"], ["konten", "Konten & media sosial"], ["produksi", "Foto & video"]])
export const INSIGHT_CATEGORY = opts([["strategi-digital", "Strategi digital"], ["desain", "Desain"], ["teknologi", "Teknologi"], ["pemasaran", "Pemasaran"], ["studi-lokal", "Studi lokal"]])
export const EMPLOYMENT = opts([["penuh-waktu", "Penuh waktu"], ["kontrak", "Kontrak"], ["magang", "Magang"], ["lepas", "Pekerja lepas"]])
export const BUDGET = opts([["di-bawah-10-juta", "Di bawah Rp10 juta"], ["10-50-juta", "Rp10–50 juta"], ["50-150-juta", "Rp50–150 juta"], ["di-atas-150-juta", "Di atas Rp150 juta"], ["belum-tahu", "Belum tahu"]])
export const TIMELINE = opts([["segera", "Secepatnya"], ["1-3-bulan", "1–3 bulan lagi"], ["3-6-bulan", "3–6 bulan lagi"], ["fleksibel", "Fleksibel"]])

/** Label of a select value, or "" for an unknown value. */
export function labelOf(options: Option[], value: unknown): string {
  return options.find((o) => o.value === value)?.label ?? ""
}

export function isOption(options: Option[], value: unknown): value is string {
  return typeof value === "string" && options.some((o) => o.value === value)
}

const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number.MAX_SAFE_INTEGER)

/** "order" ascending, entries without an order last, then by title/name. */
export function byOrder<T extends Data>(items: T[]): T[] {
  return [...items].sort((a, b) => n(a.order) - n(b.order) || (str(a.title) || str(a.name)).localeCompare(str(b.title) || str(b.name), "id"))
}

/** Featured first, then newest year, keeping the API order otherwise. */
export function byFeatured<T extends Data>(items: T[]): T[] {
  const year = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0)
  return [...items].sort((a, b) => Number(b.featured === true) - Number(a.featured === true) || year(b.year) - year(a.year))
}

/** A `tags` field as clean strings. */
export function tagList(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.filter((t): t is string => typeof t === "string" && t.trim() !== "").map((t) => t.trim())
}

/** Populated relation records (one or many); raw ids are dropped. */
export function relationRecords(v: unknown): Data[] {
  const all = Array.isArray(v) ? v : v ? [v] : []
  return all.filter((r): r is Data => !!r && typeof r === "object" && !Array.isArray(r))
}

/** The first populated record of a relation, or null. */
export function relationRecord(v: unknown): Data | null {
  return relationRecords(v)[0] ?? null
}

/** ids of a relation value: populated records or raw ids. */
export function relationIds(v: unknown): string[] {
  const all = Array.isArray(v) ? v : v ? [v] : []
  return all.flatMap((r) => {
    if (typeof r === "string") return r ? [r] : []
    const rec = r && typeof r === "object" ? (r as Data) : null
    const id = rec ? str(rec.id) || str(rec.documentId) : ""
    return id ? [id] : []
  })
}

/** URL-safe key of an entry: its slug, else its id. */
export function entryKey(e: Data): string {
  const slug = str(e.slug)
  if (/^[\w-]{1,200}$/.test(slug)) return slug
  const id = str(e.id)
  return /^[\w-]{1,200}$/.test(id) ? id : ""
}

export function entryHref(type: string, e: Data): string | null {
  const key = entryKey(e)
  return key ? `/${type}/${key}` : null
}

function parse(v: unknown): { d: Date; dateOnly: boolean } | null {
  const raw = str(v)
  if (!raw) return null
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  const d = new Date(dateOnly ? `${raw}T00:00:00Z` : raw)
  return Number.isNaN(d.getTime()) ? null : { d, dateOnly }
}

/** "20 November 2026". A plain YYYY-MM-DD is shown as that day. */
export function longDate(v: unknown, timeZone = DEFAULT_TIME_ZONE): string {
  const p = parse(v)
  if (!p) return ""
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: p.dateOnly ? "UTC" : timeZone }).format(p.d)
}

/** Is a job still open at `now`? `open: false` or a past deadline closes it. */
export function isOpen(e: Data, now: Date = new Date(), timeZone = DEFAULT_TIME_ZONE): boolean {
  if (e.open === false) return false
  const p = parse(e.deadline)
  if (!p) return true
  // A date-only deadline lasts until the end of that day in the site's zone.
  return p.dateOnly ? str(e.deadline) >= isoDay(now, timeZone) : p.d.getTime() >= now.getTime()
}

/** "Rp7.500.000"; "" for a missing or invalid number. */
export function rupiah(v: unknown): string {
  const value = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : Number.NaN
  if (!Number.isFinite(value) || value < 0) return ""
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value).replace(/\s/g, "")
}

/** Tracking code for a project brief: YYMMDD-XXXXX (no personal data in it). */
export function trackingCode(now: Date = new Date(), random: () => number = Math.random, timeZone = DEFAULT_TIME_ZONE): string {
  const day = isoDay(now, timeZone).slice(2).replace(/-/g, "")
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  let tail = ""
  for (let i = 0; i < 5; i++) tail += alphabet[Math.floor(random() * alphabet.length) % alphabet.length]
  return `${day}-${tail}`
}

/** Indonesian mobile number: 08…, 62… or +62…, 9–15 digits. */
export function validPhone(v: string): boolean {
  return /^(\+?62|0)8\d{7,12}$/.test(v.replace(/[\s.-]/g, ""))
}

/** JSON for an inline <script type="application/ld+json">: "<" is escaped so
 * CMS text cannot close the script tag. */
export function sanitizeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

/** YYYY-MM-DD of a date in a fixed zone. */
export function isoDay(date: Date, timeZone = DEFAULT_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date)
}
