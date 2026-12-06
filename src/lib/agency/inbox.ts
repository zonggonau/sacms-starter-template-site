import "server-only"
import { getSacmsWriter } from "@/lib/sacms/client"
import { AGENCY_TYPES } from "@/lib/agency/format"

// Where project briefs from /mulai-proyek go: DRAFT entries in
// `permintaan-proyek` (override with SACMS_PROJECT_REQUEST_TYPE). Drafts are
// never served by the public API, so the sender's contact details stay in
// CMS Studio (UU 27/2022 PDP). Never publish these entries.

const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/

function requestType(): string {
  const v = process.env.SACMS_PROJECT_REQUEST_TYPE?.trim() ?? ""
  return SLUG.test(v) ? v : AGENCY_TYPES.requests
}

export function canSubmit(): boolean {
  return getSacmsWriter().ok
}

export async function createProjectRequest(data: Record<string, string>): Promise<void> {
  const writer = getSacmsWriter()
  if (!writer.ok) throw new Error(`Konfigurasi belum lengkap: ${writer.missing.join(", ")}.`)
  await writer.client.collection(requestType()).create({ data, status: "DRAFT" }, { cache: "no-store" })
}
