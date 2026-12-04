import { NextResponse, type NextRequest } from "next/server"
import { ACCESS_COOKIE, REFRESH_COOKIE, clearSessionCookies, createAuthClient, writeSessionCookies } from "@/lib/auth/shared"

// Runs before /dashboard and /account (and any page you add to the matcher). Two jobs only:
//  1. Send visitors without a session to /login.
//  2. Swap an expired access token for a new one, using the refresh token.
// It is an optimistic check: pages still verify the session on the server
// with requireMember().
export async function proxy(request: NextRequest) {
  if (request.cookies.has(ACCESS_COOKIE)) return NextResponse.next()

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
  if (!refreshToken) return toLogin(request)

  const auth = createAuthClient()
  if (!auth) return NextResponse.next() // The page shows the config error.

  try {
    const tokens = await auth.auth.refresh(refreshToken)
    // Put the new tokens on the request too, so the page rendered for this
    // same request already sees them.
    request.cookies.set(ACCESS_COOKIE, tokens.accessToken)
    request.cookies.set(REFRESH_COOKIE, tokens.refreshToken)
    const response = NextResponse.next({ request: { headers: request.headers } })
    writeSessionCookies(response.cookies, tokens)
    return response
  } catch {
    const response = toLogin(request)
    clearSessionCookies(response.cookies)
    return response
  }
}

function toLogin(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = "/login"
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/dashboard/:path*", "/account/:path*"],
}
