// sacms/schema.json must stay importable: every reference resolves, in order,
// and page-sections allows exactly the blocks the frontend renders.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

type Field = { slug: string; type: string; options?: { componentSlug?: string; allowedComponents?: string[] } }
type Model = { slug: string; fields: Field[] }
const schema = JSON.parse(readFileSync(new URL("../sacms/schema.json", import.meta.url), "utf8")) as { components: Model[]; singles: Model[]; contentTypes: Model[] }

test("Components are ordered dependencies first", () => {
  const seen = new Set<string>()
  for (const c of schema.components) {
    for (const f of c.fields) {
      if (f.options?.componentSlug) assert.ok(seen.has(f.options.componentSlug), `${c.slug}.${f.slug} → ${f.options.componentSlug}`)
      for (const a of f.options?.allowedComponents ?? []) assert.ok(seen.has(a), `${c.slug}.${f.slug} allows ${a}`)
    }
    seen.add(c.slug)
  }
})

test("Single and Content Types reference existing Components", () => {
  const all = new Set(schema.components.map((c) => c.slug))
  for (const t of [...schema.singles, ...schema.contentTypes]) {
    for (const f of t.fields) if (f.options?.componentSlug) assert.ok(all.has(f.options.componentSlug), `${t.slug}.${f.slug}`)
  }
})

test("page-sections allows exactly the blocks sections.tsx renders", () => {
  const src = readFileSync(new URL("../src/components/sacms/sections.tsx", import.meta.url), "utf8") + readFileSync(new URL("../src/components/sacms/blocks/extra.ts", import.meta.url), "utf8")
  const rendered = new Set([...src.matchAll(/^\s+"?([a-z][a-z0-9-]*)"?: [A-Z]\.\w+,$/gm)].map((m) => m[1]))
  const ps = schema.components.find((c) => c.slug === "page-sections")!
  const allowed = ps.fields.find((f) => f.slug === "sections")!.options!.allowedComponents!
  assert.deepEqual([...allowed].sort(), [...rendered].sort())
})
