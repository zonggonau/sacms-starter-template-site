import "server-only"
import { SaCMS } from "@sacms/sdk"
import { readEnv, type SacmsEnv } from "@/lib/env"

// Server-only client. "server-only" makes the build fail if a "use client"
// file imports this module, so the read token cannot reach the browser.
export type SacmsSetup =
  | { ok: true; client: SaCMS; env: SacmsEnv }
  | { ok: false; missing: string[] }

let reader: SacmsSetup | undefined

function build(env: SacmsEnv, token: string | undefined): SaCMS {
  return new SaCMS({
    baseUrl: env.baseUrl,
    tenant: env.tenant,
    token,
    timeoutMs: 10_000,
  })
}

let writer: SacmsSetup | undefined

/** Client for form submissions (creates DRAFT entries). Uses SACMS_FORM_TOKEN,
 * else the read token. ok:false when no token is set at all. */
export function getSacmsWriter(): SacmsSetup {
  if (writer) return writer
  const result = readEnv()
  if (!result.ok) return (writer = { ok: false, missing: result.missing })
  if (!result.env.formToken) return (writer = { ok: false, missing: ["SACMS_FORM_TOKEN"] })
  return (writer = { ok: true, client: build(result.env, result.env.formToken), env: result.env })
}

let admin: SacmsSetup | undefined

/** Client for the dashboard's create/update/delete. Uses SACMS_ADMIN_TOKEN,
 * else the read token. Call it only after canManage() allowed the member. */
export function getSacmsAdmin(): SacmsSetup {
  if (admin) return admin
  const result = readEnv()
  if (!result.ok) return (admin = { ok: false, missing: result.missing })
  if (!result.env.adminToken) return (admin = { ok: false, missing: ["SACMS_ADMIN_TOKEN"] })
  return (admin = { ok: true, client: build(result.env, result.env.adminToken), env: result.env })
}

/** Read client for public pages. Uses SACMS_API_TOKEN when it is set. */
export function getSacms(): SacmsSetup {
  if (reader) return reader
  const result = readEnv()
  if (!result.ok) return (reader = { ok: false, missing: result.missing })
  return (reader = { ok: true, client: build(result.env, result.env.token), env: result.env })
}
