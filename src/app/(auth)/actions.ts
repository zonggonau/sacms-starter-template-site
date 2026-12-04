"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { SaCMSError } from "@sacms/sdk"
import { REFRESH_COOKIE, clearSessionCookies, createAuthClient, safeNextPath, writeSessionCookies } from "@/lib/auth/shared"
import { toErrorMessage } from "@/lib/sacms/content"
import { isAuthEnabled } from "@/lib/auth/feature"
import { formValues, type FormState } from "@/lib/form-state"
import { fieldErrorsOf } from "@/lib/validation"
import { toRoute } from "@/lib/route"

const NOT_CONFIGURED = {
  status: "error" as const,
  message: "Konfigurasi SaCMS belum lengkap: isi SACMS_BASE_URL dan SACMS_TENANT (lihat .env.example).",
}

// A Server Action is a public endpoint: hiding the pages is not enough.
const AUTH_OFF = { status: "error" as const, message: "Login tidak diaktifkan di situs ini." }

const loginSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
  password: z.string().min(1, "Masukkan kata sandi."),
})

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAuthEnabled())) return AUTH_OFF
  // Never send the password back to the browser.
  const values = formValues(formData, ["email", "next"])
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors: fieldErrorsOf(parsed.error), values }
  }

  const auth = createAuthClient()
  if (!auth) return { ...NOT_CONFIGURED, values }

  try {
    const session = await auth.auth.login(parsed.data.email, parsed.data.password)
    writeSessionCookies(await cookies(), session)
  } catch (err) {
    if (err instanceof SaCMSError && (err.status === 400 || err.status === 401)) {
      return { status: "error", message: "Email atau kata sandi salah.", values }
    }
    return { status: "error", message: toErrorMessage(err), values }
  }

  // redirect() throws, so it stays outside the try block above.
  redirect(toRoute(safeNextPath(formData.get("next"))))
}

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Masukkan nama.").max(100, "Nama paling banyak 100 karakter."),
    email: z.email("Masukkan alamat email yang valid."),
    password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(200),
    passwordConfirmation: z.string(),
  })
  .refine((d) => d.password === d.passwordConfirmation, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["passwordConfirmation"],
  })

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAuthEnabled())) return AUTH_OFF
  const values = formValues(formData, ["name", "email"])
  const parsed = registerSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: "error", message: "Periksa kembali isian Anda.", fieldErrors: fieldErrorsOf(parsed.error), values }
  }

  const auth = createAuthClient()
  if (!auth) return { ...NOT_CONFIGURED, values }

  try {
    const result = await auth.auth.register({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    })
    if ("requiresEmailVerification" in result) {
      return { status: "success", message: "Akun dibuat. Buka email Anda dan klik tautan verifikasi, lalu masuk." }
    }
    writeSessionCookies(await cookies(), result)
  } catch (err) {
    // SaCMS explains why (email taken, registration closed): show its message.
    return { status: "error", message: toErrorMessage(err), values }
  }

  redirect("/dashboard")
}

export async function logout(): Promise<void> {
  const store = await cookies()
  const refreshToken = store.get(REFRESH_COOKIE)?.value
  const auth = createAuthClient()
  if (auth && refreshToken) {
    // Revokes the session in SaCMS. The cookies are cleared either way.
    await auth.auth.logout(refreshToken).catch(() => undefined)
  }
  clearSessionCookies(store)
  redirect("/")
}
