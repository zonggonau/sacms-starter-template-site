import "server-only"
import { notFound } from "next/navigation"
import { authEnabled } from "@/lib/config"
import { readSiteSettings } from "@/lib/sacms/site"

// The auth switch (site-settings → enable_auth). Off: no "Masuk" link, and
// /login, /register, /account and /dashboard answer 404.

export async function isAuthEnabled(): Promise<boolean> {
  return authEnabled(await readSiteSettings())
}

/** Use in layouts, pages and actions that only exist when auth is on. */
export async function requireAuthFeature(): Promise<void> {
  if (!(await isAuthEnabled())) notFound()
}
