import "server-only"
import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SaCMSError, type MemberUser } from "@sacms/sdk"
import { requireAuthFeature } from "@/lib/auth/feature"
import { ACCESS_COOKIE, REFRESH_COOKIE, createAuthClient } from "@/lib/auth/shared"

export type MemberState =
  | { status: "signed-out" }
  | { status: "signed-in"; member: MemberUser }
  | { status: "error"; message: string }

/**
 * The signed-in member for this request, checked against SaCMS. Wrapped in
 * React cache() so a layout, a page and an action share one /me call.
 * proxy.ts refreshes an expired access token before the request gets here.
 */
export const getMember = cache(async (): Promise<MemberState> => {
  const store = await cookies()
  const accessToken = store.get(ACCESS_COOKIE)?.value
  if (!accessToken) return { status: "signed-out" }

  const auth = createAuthClient()
  if (!auth) return { status: "error", message: "Konfigurasi SaCMS belum lengkap (lihat .env.example)." }

  try {
    const { user } = await auth.auth.me(accessToken)
    return { status: "signed-in", member: user }
  } catch (err) {
    // A rejected token means the session ended (revoked or expired early).
    if (err instanceof SaCMSError && (err.status === 401 || err.status === 403)) return { status: "signed-out" }
    const detail = err instanceof SaCMSError ? `${err.status}: ${err.message}` : "tidak bisa terhubung"
    return { status: "error", message: `Sesi tidak bisa diperiksa (${detail}).` }
  }
})

/** Cheap check for the header: is there any session cookie at all? */
export async function hasSessionCookie(): Promise<boolean> {
  const store = await cookies()
  return store.has(ACCESS_COOKIE) || store.has(REFRESH_COOKIE)
}

/** Use in pages and actions that need a signed-in member. */
export async function requireMember(nextPath: string): Promise<MemberUser> {
  await requireAuthFeature()
  const state = await getMember()
  if (state.status === "error") throw new Error(state.message)
  if (state.status === "signed-out") redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  return state.member
}
