// Unit tests for lib/sanitize.ts (richText and short-field rendering).
// Run with `npm test` (Node 22.18+ / 24: TypeScript runs without a build step).
import { test } from "node:test"
import assert from "node:assert/strict"
import { inlineHtml, looksHtml, looksMarkdown, plainText, sanitizeRichText } from "../src/lib/sanitize.ts"

test("richText: scripts, event handlers and javascript: links are removed", () => {
  const out = sanitizeRichText('<p>ok<script>alert(1)</script></p><img src=x onerror=alert(1)><a href="JaVaScRiPt:x">j</a><a href="//evil.com">e</a>')
  assert.equal(out.includes("script"), false)
  assert.equal(out.includes("onerror"), false)
  assert.equal(/javascript:/i.test(out), false)
  assert.equal(out.includes("//evil.com"), false)
})

test("richText: only safe styles survive", () => {
  assert.equal(sanitizeRichText('<p style="text-align:center;position:fixed;background:url(x)">c</p>'), '<p style="text-align:center">c</p>')
})

test("richText: target=_blank gets rel=noopener noreferrer", () => {
  assert.match(sanitizeRichText('<a href="https://a.b" target="_blank">n</a>'), /rel="noopener noreferrer"/)
})

test("richText: data: URLs only for raster images, ids only on headings", () => {
  const out = sanitizeRichText('<img src="data:image/png;base64,AA"><img src="data:image/svg+xml;base64,AA"><h2 id="a">h</h2><p id="b">p</p>')
  assert.match(out, /data:image\/png/)
  assert.equal(out.includes("svg"), false)
  assert.match(out, /<h2 id="a">/)
  assert.match(out, /<p>p<\/p>/)
})

test("short field: editor HTML renders as inline lines, no <p> inside <p>", () => {
  assert.equal(inlineHtml("<p>Konten&nbsp;Beranda</p>"), '<span class="cms-line">Konten\u00a0Beranda</span>')
  assert.equal(inlineHtml("<p>Satu</p><p></p><p>Dua</p>"), '<span class="cms-line">Satu</span><span class="cms-line">Dua</span>')
  assert.equal(inlineHtml('<span class="evil">x</span>').includes("evil"), false)
})

test("plainText: tags removed, entities decoded, whitespace collapsed", () => {
  assert.equal(plainText("<p>Konten&nbsp;Beranda</p><p>Dua &amp; tiga</p>"), "Konten Beranda Dua & tiga")
  assert.equal(plainText("<p></p>"), "")
  assert.equal(plainText(42), "")
})

test("format detection", () => {
  assert.equal(looksHtml("<p>x</p>"), true)
  assert.equal(looksHtml("a &nbsp; b"), true)
  assert.equal(looksHtml("teks biasa"), false)
  assert.equal(looksMarkdown("**tebal** dan [t](/x)"), true)
  assert.equal(looksMarkdown("- a\n- b"), true)
  assert.equal(looksMarkdown("Teks biasa - bukan daftar"), false)
})
