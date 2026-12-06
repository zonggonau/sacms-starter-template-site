"use server"

import { after } from "next/server"
import { headers } from "next/headers"
import { z } from "zod"
import { SaCMSError } from "@sacms/sdk"
import { formValues, type FormState } from "@/lib/form-state"
import { fieldErrorsOf } from "@/lib/validation"
import { createProjectRequest } from "@/lib/agency/inbox"
import { listServices, siteTimeZone } from "@/lib/agency/api"
import { BUDGET, TIMELINE, trackingCode, validPhone, type Option } from "@/lib/agency/format"

// /mulai-proyek: a project brief. Everything the browser sends is re-checked
// here. Entries are saved as DRAFT (never public). Spam guards: a honeypot
// field, a minimum fill time, and a per-address limit.

const values = (list: Option[]) => list.map((o) => o.value) as [string, ...string[]]

// Per-address limit: 5 submissions per 10 minutes per server instance.
const WINDOW_MS = 10 * 60_000
const LIMIT = 5
const hits = new Map<string, number[]>()

async function limited(): Promise<boolean> {
  const h = await headers()
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim().slice(0, 64)
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= LIMIT) return true
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return false
}

/** Bot checks: filled honeypot, or sent faster than 3 seconds after load. */
function looksLikeBot(formData: FormData): boolean {
  const trap = formData.get("website")
  if (typeof trap === "string" && trap.trim() !== "") return true
  const started = Number(formData.get("started"))
  return Number.isFinite(started) && started > 0 && Date.now() - started < 3000
}

function log(outcome: "ok" | "invalid" | "bot" | "limited" | "failed") {
  after(() => console.info(JSON.stringify({ level: "info", source: "forms", form: "permintaan-proyek", outcome, at: new Date().toISOString() })))
}

const FIELDS = ["name", "organization", "email", "phone", "service", "budget", "timeline", "location", "message", "consent"]

const schema = z.object({
  name: z.string().trim().min(2, "Isi nama Anda.").max(120),
  organization: z.string().trim().max(160),
  email: z.email("Masukkan alamat email yang valid.").max(200),
  phone: z.union([z.literal(""), z.string().trim().refine(validPhone, "Masukkan nomor HP yang valid, misalnya 0812 3456 7890.")]),
  service: z.string().max(200),
  budget: z.enum(values(BUDGET), { message: "Pilih perkiraan anggaran." }),
  timeline: z.enum(values(TIMELINE), { message: "Pilih kapan proyek dimulai." }),
  location: z.string().trim().max(160),
  message: z.string().trim().min(20, "Ceritakan kebutuhan Anda, minimal 20 karakter.").max(3000, "Pesan maksimal 3.000 karakter."),
  consent: z.literal("ya", { message: "Centang persetujuan pemrosesan data pribadi." }),
})

export async function submitProjectRequest(_prev: FormState, formData: FormData): Promise<FormState> {
  const v = formValues(formData, FIELDS)
  if (looksLikeBot(formData)) {
    log("bot")
    return { status: "success", message: "Brief Anda sudah kami terima." }
  }
  const parsed = schema.safeParse(v)
  if (!parsed.success) {
    log("invalid")
    return { status: "error", message: "Periksa kembali isian yang ditandai.", fieldErrors: fieldErrorsOf(parsed.error), values: v }
  }
  if (await limited()) {
    log("limited")
    return { status: "error", message: "Terlalu banyak kiriman dari jaringan Anda. Coba lagi dalam 10 menit.", values: v }
  }
  const d = parsed.data
  // The service must be a published layanan; its title is looked up here.
  let service = ""
  if (d.service) {
    const services = await listServices()
    const hit = services.status === "ok" ? services.items.find((s) => s.slug === d.service) : undefined
    if (!hit || typeof hit.title !== "string") {
      log("invalid")
      return { status: "error", message: "Periksa kembali isian yang ditandai.", fieldErrors: { service: "Pilih layanan dari daftar." }, values: v }
    }
    service = hit.title
  }
  const code = `BRF-${trackingCode(new Date(), Math.random, siteTimeZone())}`
  try {
    await createProjectRequest({
      name: d.name,
      ...(d.organization ? { organization: d.organization } : {}),
      email: d.email,
      ...(d.phone ? { phone: d.phone.replace(/[\s.-]/g, "") } : {}),
      ...(service ? { service } : {}),
      budget: d.budget,
      timeline: d.timeline,
      ...(d.location ? { location: d.location } : {}),
      message: d.message,
      tracking_code: code,
      follow_up: "baru",
    })
    log("ok")
    return { status: "success", message: `Terima kasih, ${d.name}. Brief Anda tercatat dengan kode ${code}. Tim kami akan menghubungi ${d.email} dalam dua hari kerja.` }
  } catch (err) {
    log("failed")
    if (err instanceof SaCMSError) console.error(`[permintaan-proyek] SaCMS ${err.status}: ${err.message}`)
    else console.error("[permintaan-proyek]", err)
    return { status: "error", message: "Brief belum bisa dikirim. Silakan coba lagi, atau hubungi kami lewat email atau WhatsApp di bagian bawah halaman.", values: v }
  }
}
