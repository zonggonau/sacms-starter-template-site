import "server-only"
import { getHomepage, getSiteSettings } from "@/lib/sacms/content"
import { publishedPages } from "@/lib/sacms/pages"
import { modules } from "@/lib/config"
import { getSacmsWriter } from "@/lib/sacms/client"

// Where form submissions go. A submission becomes a DRAFT entry in a Content
// Type of the workspace, so it never shows up on the public API.
//
// The target is never taken from the browser on trust:
// - contact form ("form-section"): its `form_key` is a Content Type slug, and
//   the server only accepts a key that an editor put on a published
//   form-section block (homepage). A visitor cannot point the form at another
//   Content Type.
// - newsletter: the Content Type comes from SACMS_NEWSLETTER_TYPE (deploy
//   setting), never from the page.

const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/

export function isFormKey(v: unknown): v is string {
  return typeof v === "string" && SLUG.test(v)
}

/** Can this server create entries at all? (A token is set.) */
export function canSubmit(): boolean {
  return getSacmsWriter().ok
}

function collectFormKeys(value: unknown, out: Set<string>, depth = 0): void {
  if (depth > 12 || !value || typeof value !== "object") return
  if (Array.isArray(value)) {
    for (const v of value) collectFormKeys(v, out, depth + 1)
    return
  }
  const rec = value as Record<string, unknown>
  if (rec.__component === "form-section" && isFormKey(rec.form_key)) {
    const settings = rec.settings && typeof rec.settings === "object" ? (rec.settings as Record<string, unknown>) : {}
    if (settings.enabled !== false) out.add(rec.form_key)
  }
  for (const v of Object.values(rec)) collectFormKeys(v, out, depth + 1)
}

/** form_keys an editor published on a form-section block: homepage,
 * site-settings, or any static page. */
export async function publishedFormKeys(): Promise<Set<string>> {
  const keys = new Set<string>()
  const [home, settings, pages] = await Promise.all([getHomepage(), getSiteSettings(), publishedPages()])
  if (home.status === "ok") collectFormKeys(home.data, keys)
  if (settings.status === "ok") collectFormKeys(settings.data, keys)
  collectFormKeys(pages, keys)
  return keys
}

export function newsletterTarget(): string | null {
  return modules().newsletterType
}

/** Creates one DRAFT entry. Throws the SDK error on failure. */
export async function createSubmission(contentType: string, data: Record<string, string>): Promise<void> {
  const writer = getSacmsWriter()
  if (!writer.ok) throw new Error(`Konfigurasi belum lengkap: ${writer.missing.join(", ")}.`)
  await writer.client.collection(contentType).create({ data, status: "DRAFT" }, { cache: "no-store" })
}
