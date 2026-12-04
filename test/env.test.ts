// Unit tests for lib/env.ts and lib/config.ts (env reading).
import { test } from "node:test"
import assert from "node:assert/strict"
import { readEnv } from "../src/lib/env.ts"

test("SaCMS deploy names are accepted", () => {
  const r = readEnv({ NEXT_PUBLIC_SACMS_API_URL: "https://sacms.cloud/api/public/demo", NEXT_PUBLIC_SACMS_TENANT: "demo", SACMS_API_KEY: "k" } as NodeJS.ProcessEnv)
  assert.equal(r.ok, true)
  if (r.ok) {
    assert.equal(r.env.baseUrl, "https://sacms.cloud")
    assert.equal(r.env.tenant, "demo")
    assert.equal(r.env.token, "k")
    assert.equal(r.env.formToken, "k")
    assert.equal(r.env.adminToken, "k")
  }
})

test("SACMS_ADMIN_TOKEN wins for dashboard writes", () => {
  const r = readEnv({ SACMS_BASE_URL: "https://a.test", SACMS_TENANT: "t", SACMS_API_KEY: "read", SACMS_ADMIN_TOKEN: "write" } as NodeJS.ProcessEnv)
  assert.equal(r.ok && r.env.token, "read")
  assert.equal(r.ok && r.env.adminToken, "write")
})

test("starter names win, empty values count as missing", () => {
  const r = readEnv({ SACMS_BASE_URL: "https://a.test", NEXT_PUBLIC_SACMS_API_URL: "https://b.test", SACMS_TENANT: "  ", NEXT_PUBLIC_SACMS_TENANT: "t" } as NodeJS.ProcessEnv)
  assert.equal(r.ok && r.env.baseUrl, "https://a.test")
  assert.equal(r.ok && r.env.tenant, "t")
})

test("missing connection is reported, not thrown", () => {
  const r = readEnv({} as NodeJS.ProcessEnv)
  assert.deepEqual(r, { ok: false, missing: ["SACMS_BASE_URL", "SACMS_TENANT"] })
})

test("modules(): slugs and paths are validated", async () => {
  process.env.SACMS_DETAIL_TYPES = "artikel, produk ,Bad Slug,../x"
  process.env.SACMS_POSTS_PATH = "//evil.com"
  process.env.SACMS_NEWSLETTER_TYPE = "pelanggan-newsletter"
  const { modules } = await import("../src/lib/config.ts")
  const m = modules()
  assert.deepEqual(m.detailTypes, ["artikel", "produk"])
  assert.equal(m.postsPath, null)
  assert.equal(m.newsletterType, "pelanggan-newsletter")
})

test("authEnabled(): only a real true switches auth on", async () => {
  const { authEnabled } = await import("../src/lib/config.ts")
  assert.equal(authEnabled({ enable_auth: true }), true)
  for (const settings of [{}, { enable_auth: false }, { enable_auth: "true" }, { enable_auth: null }]) assert.equal(authEnabled(settings), false)
})
