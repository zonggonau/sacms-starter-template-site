"use server"

import { after } from "next/server"
import { z } from "zod"
import { SaCMSError } from "@sacms/sdk"
import { toErrorMessage } from "@/lib/sacms/content"
import { formValues, type FormState } from "@/lib/form-state"
import { createSubmission, isFormKey, newsletterTarget, publishedFormKeys } from "@/lib/sacms/forms"
import { fieldErrorsOf } from "@/lib/validation"

// Server Actions for the contact form (form-section) and the newsletter form
// (newsletter-section, also in the footer). The messages shown on success or
// failure come from the CMS copy the form sends along (success / error
// texts), with a plain fallback.

const contactSchema = z.object({
  name: z.string().trim().min(1, "Isi nama Anda.").max(120),
  email: z.email("Masukkan alamat email yang valid.").max(200),
  message: z.string().trim().min(1, "Tulis pesan Anda.").max(5000),
})

const newsletterSchema = z.object({
  email: z.email("Masukkan alamat email yang valid.").max(200),
})

const text = (formData: FormData, name: string, max = 300) => {
  const v = formData.get(name)
  return typeof v === "string" ? v.trim().slice(0, max) : ""
}

/** One log line per submission, written after the response is sent (Next.js
 * after()), so the visitor never waits for it. No names or emails: only the
 * form, its target and the outcome. */
function logSubmission(form: "contact" | "newsletter", target: string, outcome: "ok" | "invalid" | "rejected" | "bot" | "failed") {
  after(() => {
    console.info(JSON.stringify({ level: "info", source: "forms", form, target, outcome, at: new Date().toISOString() }))
  })
}

/** Bots fill the hidden "website" field; people never see it. */
function isBot(formData: FormData): boolean {
  return text(formData, "website") !== ""
}

function failure(err: unknown, fallback: string): string {
  // 403: the token may read but not create entries. 404: the Content Type
  // does not exist. Both are setup problems the editor's own error text
  // should cover; log the real cause for the developer.
  if (err instanceof SaCMSError) console.error(`[forms] SaCMS ${err.status}: ${err.message}`)
  else console.error("[forms]", err)
  return fallback || toErrorMessage(err)
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["name", "email", "message"])
  const successText = text(formData, "success_message") || "Pesan Anda sudah terkirim."
  const errorText = text(formData, "error_message")
  const key = text(formData, "form_key", 64)
  if (isBot(formData)) {
    logSubmission("contact", key, "bot")
    return { status: "success", message: successText }
  }
  if (!isFormKey(key) || !(await publishedFormKeys()).has(key)) {
    logSubmission("contact", key, "rejected")
    return { status: "error", message: errorText || "Formulir ini belum aktif.", values }
  }
  const parsed = contactSchema.safeParse({ name: values.name, email: values.email, message: values.message })
  if (!parsed.success) {
    logSubmission("contact", key, "invalid")
    return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors: fieldErrorsOf(parsed.error), values }
  }
  try {
    await createSubmission(key, parsed.data)
    logSubmission("contact", key, "ok")
    return { status: "success", message: successText }
  } catch (err) {
    logSubmission("contact", key, "failed")
    return { status: "error", message: failure(err, errorText || "Pesan belum bisa dikirim. Coba lagi nanti."), values }
  }
}

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["email"])
  const successText = text(formData, "success_message") || "Terima kasih, Anda sudah terdaftar."
  const target = newsletterTarget()
  if (isBot(formData)) {
    logSubmission("newsletter", target ?? "", "bot")
    return { status: "success", message: successText }
  }
  if (!target) {
    logSubmission("newsletter", "", "rejected")
    return { status: "error", message: "Pendaftaran newsletter belum aktif.", values }
  }
  const parsed = newsletterSchema.safeParse({ email: values.email })
  if (!parsed.success) {
    logSubmission("newsletter", target, "invalid")
    return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors: fieldErrorsOf(parsed.error), values }
  }
  try {
    await createSubmission(target, parsed.data)
    logSubmission("newsletter", target, "ok")
    return { status: "success", message: successText }
  } catch (err) {
    logSubmission("newsletter", target, "failed")
    return { status: "error", message: failure(err, "Pendaftaran belum bisa diproses. Coba lagi nanti."), values }
  }
}
