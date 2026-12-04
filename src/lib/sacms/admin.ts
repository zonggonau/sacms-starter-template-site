import "server-only"
import { SaCMS } from "@sacms/sdk"
import { readEnv } from "@/lib/env"

// Client for the dashboard's create/update/delete, kept apart from the
// starter's locked bridge (lib/sacms/client.ts). Uses SACMS_ADMIN_TOKEN, else
// the read token. Call it only after canManage() allowed the member.

export type AdminSetup = { ok: true; client: SaCMS } | { ok: false; missing: string[] }

let admin: AdminSetup | undefined

export function getSacmsAdmin(): AdminSetup {
  if (admin) return admin
  const result = readEnv()
  if (!result.ok) return (admin = { ok: false, missing: result.missing })
  if (!result.env.adminToken) return (admin = { ok: false, missing: ["SACMS_ADMIN_TOKEN"] })
  const client = new SaCMS({ baseUrl: result.env.baseUrl, tenant: result.env.tenant, token: result.env.adminToken, timeoutMs: 10_000 })
  return (admin = { ok: true, client })
}
