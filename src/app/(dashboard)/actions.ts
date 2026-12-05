"use server"

import { redirect } from "next/navigation"
import { revalidatePath, revalidateTag } from "next/cache"
import { requireMember } from "@/lib/auth/session"
import { canManage } from "@/lib/auth/admin"
import { getSacmsAdmin } from "@/lib/sacms/admin"
import { collectionFields, findCollection, getEntry, type FieldDef } from "@/lib/sacms/collections"
import { cacheEnabled, SACMS_TAG } from "@/lib/sacms/cache"
import { toErrorMessage } from "@/lib/sacms/content"
import { toRoute } from "@/lib/route"
import type { FormState } from "@/lib/form-state"

// Dashboard create/update/delete for any collection. Every action checks the
// session and canManage() itself: a Server Action is a public endpoint, so
// the hidden buttons in the UI are not the guard.

const WRITE_STATUS = new Set(["DRAFT", "PUBLISHED"])
const ID = /^[\w-]{1,100}$/

type Guard = { ok: true; fields: FieldDef[]; inputFields: string[] } | { ok: false; message: string }

async function guard(slug: string): Promise<Guard> {
  const member = await requireMember(`/dashboard/koleksi/${encodeURIComponent(slug)}`)
  if (!canManage(member)) return { ok: false, message: "Akun Anda tidak punya izin mengelola entri." }
  const collection = await findCollection(slug)
  if (collection.status !== "ok") return { ok: false, message: collection.status === "error" ? collection.message : "Koleksi tidak ditemukan." }
  const fields = await collectionFields(slug)
  if (fields.status !== "ok") return { ok: false, message: fields.status === "error" ? fields.message : "Field koleksi ini tidak bisa dibaca." }
  return { ok: true, ...fields.data }
}

function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
}

/** Form values → typed entry data, with per-field errors. */
function readFields(fields: FieldDef[], formData: FormData) {
  const data: Record<string, unknown> = {}
  const values: Record<string, string> = {}
  const fieldErrors: Record<string, string> = {}
  for (const f of fields) {
    const raw = formData.get(f.name)
    const text = typeof raw === "string" ? raw.trim() : ""
    values[f.name] = typeof raw === "string" ? raw : ""
    if (f.kind === "relation") {
      const ids = formData.getAll(f.name).filter((v): v is string => typeof v === "string" && ID.test(v))
      values[f.name] = ids.join(",")
      if (f.required && !ids.length) fieldErrors[f.name] = `${f.label} wajib diisi.`
      data[f.name] = ids
      continue
    }
    if (f.kind === "boolean") {
      data[f.name] = raw === "on" || raw === "true"
      continue
    }
    if (!text) {
      if (f.required) fieldErrors[f.name] = `${f.label} wajib diisi.`
      else data[f.name] = null
      continue
    }
    if (f.kind === "integer" || f.kind === "number") {
      const n = Number(text)
      if (!Number.isFinite(n) || (f.kind === "integer" && !Number.isInteger(n))) fieldErrors[f.name] = `${f.label} harus berupa angka${f.kind === "integer" ? " bulat" : ""}.`
      else data[f.name] = n
    } else if (f.kind === "select") {
      if (!f.options?.includes(text)) fieldErrors[f.name] = `Pilih ${f.label} dari daftar.`
      else data[f.name] = text
    } else if (f.kind === "datetime") {
      // datetime-local has no zone; the form shows and sends UTC.
      const d = new Date(/(Z|[+-]\d\d:?\d\d)$/.test(text) ? text : `${text}Z`)
      if (Number.isNaN(d.getTime())) fieldErrors[f.name] = `${f.label} bukan tanggal yang valid.`
      else data[f.name] = d.toISOString()
    } else {
      data[f.name] = f.kind === "text" ? text : (raw as string)
    }
  }
  // An empty slug is filled from the title, as the SaCMS editor does.
  if (fields.some((f) => f.name === "slug") && !data.slug && typeof data.title === "string") {
    data.slug = slugify(data.title)
    delete fieldErrors.slug
  }
  return { data, values, fieldErrors }
}

function writeStatus(formData: FormData): string | undefined {
  const s = formData.get("status")
  return typeof s === "string" && WRITE_STATUS.has(s) ? s : undefined
}

function refresh(slug: string) {
  revalidatePath(`/dashboard/koleksi/${slug}`)
  revalidatePath("/dashboard")
  if (cacheEnabled()) revalidateTag(SACMS_TAG, { expire: 0 })
}

function writeError(err: unknown): string {
  const message = toErrorMessage(err)
  return /\b(401|403)\b/.test(message) ? `${message} Token belum punya izin menulis: isi SACMS_ADMIN_TOKEN dengan token full-access workspace.` : message
}

export async function createEntry(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const g = await guard(slug)
  if (!g.ok) return { status: "error", message: g.message }
  const { data, values, fieldErrors } = readFields(g.fields, formData)
  if (Object.keys(fieldErrors).length) return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors, values }

  const admin = getSacmsAdmin()
  if (!admin.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${admin.missing.join(", ")}.`, values }
  try {
    await admin.client.collection(slug).create({ data, status: writeStatus(formData) ?? "DRAFT" }, { cache: "no-store" })
  } catch (err) {
    return { status: "error", message: writeError(err), values }
  }
  refresh(slug)
  redirect(toRoute(`/dashboard/koleksi/${slug}?saved=created`))
}

export async function updateEntry(slug: string, id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const g = await guard(slug)
  if (!g.ok) return { status: "error", message: g.message }
  if (!ID.test(id)) return { status: "error", message: "Entri tidak valid." }
  const { data, values, fieldErrors } = readFields(g.fields, formData)
  if (Object.keys(fieldErrors).length) return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors, values }

  // Fields the form does not edit (media, relations, lists) are sent back as
  // they are, so an update never clears them.
  const current = await getEntry(slug, id)
  if (current.status !== "ok") return { status: "error", message: current.status === "error" ? current.message : "Entri tidak ditemukan.", values }
  const kept = Object.fromEntries(g.inputFields.filter((n) => !(n in data) && n in current.data).map((n) => [n, current.data[n]]))

  const admin = getSacmsAdmin()
  if (!admin.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${admin.missing.join(", ")}.`, values }
  try {
    await admin.client.collection(slug).update(id, { data: { ...kept, ...data }, status: writeStatus(formData) }, { cache: "no-store" })
  } catch (err) {
    return { status: "error", message: writeError(err), values }
  }
  refresh(slug)
  redirect(toRoute(`/dashboard/koleksi/${slug}?saved=updated`))
}

export async function deleteEntry(slug: string, id: string): Promise<FormState> {
  const g = await guard(slug)
  if (!g.ok) return { status: "error", message: g.message }
  if (!ID.test(id)) return { status: "error", message: "Entri tidak valid." }
  const admin = getSacmsAdmin()
  if (!admin.ok) return { status: "error", message: `Konfigurasi belum lengkap: ${admin.missing.join(", ")}.` }
  try {
    await admin.client.collection(slug).delete(id, { cache: "no-store" })
  } catch (err) {
    return { status: "error", message: writeError(err) }
  }
  refresh(slug)
  redirect(toRoute(`/dashboard/koleksi/${slug}?saved=deleted`))
}
