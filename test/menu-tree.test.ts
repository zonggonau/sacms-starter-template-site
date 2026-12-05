// Header menu tree (lib/menu-tree.ts): three levels from menu + mega_menu.
import { test } from "node:test"
import assert from "node:assert/strict"
import { buildMenu } from "../src/lib/menu-tree.ts"

const safe = (v: unknown) => (typeof v === "string" && (v.startsWith("/") || v.startsWith("https://")) ? v : null)

test("buildMenu nests a mega-menu group under the level-2 link with the same label", () => {
  const tree = buildMenu(
    [{ label: "Tentang", href: "/tentang", children: [{ label: "Layanan", href: "/layanan" }, { label: "Tim", href: "/tim" }] }],
    [{ heading: "  LAYANAN ", links: [{ label: "Poli Umum", href: "/layanan/poli-umum" }, { label: "Jahat", href: "javascript:alert(1)" }] }],
    safe,
  )
  assert.equal(tree.length, 1)
  assert.deepEqual(tree[0].children[0].children, [{ label: "Poli Umum", href: "/layanan/poli-umum", newTab: false }])
  assert.deepEqual(tree[0].children[1].children, [])
})

test("buildMenu turns an unmatched group into its own dropdown and skips empty rows", () => {
  const tree = buildMenu(
    [{ label: "Berita", href: "/berita" }, { label: "" }],
    [{ heading: "Tautan", links: [{ label: "LAPOR!", href: "https://www.lapor.go.id", new_tab: true }] }, { heading: "Kosong", links: [] }],
    safe,
  )
  assert.deepEqual(tree.map((m) => m.label), ["Berita", "Tautan"])
  assert.equal(tree[1].href, null)
  assert.deepEqual(tree[1].children[0], { label: "LAPOR!", href: "https://www.lapor.go.id", newTab: true, children: [] })
})
