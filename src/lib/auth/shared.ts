import { SaCMS } from "@sacms/sdk"
import { readEnv } from "@/lib/env"

// Shared by proxy.ts and the server code in session.ts. Kept free of
// "server-only" and next/headers so the proxy can import it.

export const ACCESS_COOKIE = "sacms_at"
export const REFRESH_COOKIE = "sacms_rt"

/** Refresh tokens are kept for 30 days; SaCMS rotates them on every refresh. */
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30

interface CookieWriter {
  set(name: string, value: string, options: Record<string, unknown>): unknown
}

const base = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
}

/**
 * Stores a member session. The access cookie expires 30 seconds before the
 * token itself, so the proxy refreshes it before SaCMS would reject it.
 */
export function writeSessionCookies(
  store: CookieWriter,
  tokens: { accessToken: string; refreshToken: string; expiresIn: number },
) {
  store.set(ACCESS_COOKIE, tokens.accessToken, { ...base, maxAge: Math.max(60, tokens.expiresIn - 30) })
  store.set(REFRESH_COOKIE, tokens.refreshToken, { ...base, maxAge: REFRESH_MAX_AGE })
}

export function clearSessionCookies(store: CookieWriter) {
  store.set(ACCESS_COOKIE, "", { ...base, maxAge: 0 })
  store.set(REFRESH_COOKIE, "", { ...base, maxAge: 0 })
}

/**
 * Client for member auth calls. It carries no service token: login, refresh
 * and logout do not need one, and /me sends the member's own token.
 */
export function createAuthClient(): SaCMS | null {
  const result = readEnv()
  if (!result.ok) return null
  return new SaCMS({ baseUrl: result.env.baseUrl, tenant: result.env.tenant, timeoutMs: 10_000 })
}

/** Accepts only same-site paths, so ?next= cannot send people to another site. */
export function safeNextPath(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string") return fallback
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback
  return value
}
