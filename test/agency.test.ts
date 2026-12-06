// Pure agency helpers: select labels, sorting, relations, dates in WIT, job
// status, rupiah, tracking codes, phone checks and JSON-LD escaping.
import { test } from "node:test"
import assert from "node:assert/strict"
import {
  BUDGET, SECTOR, byFeatured, byOrder, entryHref, isOpen, isOption, labelOf, longDate, relationIds,
  relationRecords, rupiah, sanitizeJsonLd, tagList, trackingCode, validPhone,
} from "../src/lib/agency/format.ts"

test("select labels and option checks", () => {
  assert.equal(labelOf(SECTOR, "umkm"), "UMKM & koperasi")
  assert.equal(labelOf(SECTOR, "x"), "")
  assert.equal(isOption(BUDGET, "10-50-juta"), true)
  assert.equal(isOption(BUDGET, "10-50-juta<script>"), false)
  assert.equal(isOption(BUDGET, undefined), false)
})

test("order sort keeps entries without order last; featured sort puts featured and newest first", () => {
  assert.deepEqual(byOrder([{ title: "B" }, { title: "C", order: 2 }, { title: "A", order: 1 }]).map((e) => e.title), ["A", "C", "B"])
  const projects = [{ title: "lama", year: 2023 }, { title: "baru", year: 2026 }, { title: "unggulan", year: 2024, featured: true }]
  assert.deepEqual(byFeatured(projects).map((e) => e.title), ["unggulan", "baru", "lama"])
})

test("relations: populated records and raw ids", () => {
  assert.deepEqual(relationIds(["a", { id: "b" }, { documentId: "c" }, null]), ["a", "b", "c"])
  assert.deepEqual(relationIds("a"), ["a"])
  assert.deepEqual(relationRecords(["a", { id: "b", title: "B" }]), [{ id: "b", title: "B" }])
  assert.deepEqual(tagList(["  x ", "", 3, "y"]), ["x", "y"])
})

test("entry links use the slug, else a safe id", () => {
  assert.equal(entryHref("portofolio", { slug: "kopi-lembah", id: "1" }), "/portofolio/kopi-lembah")
  assert.equal(entryHref("portofolio", { slug: "../x", id: "abc" }), "/portofolio/abc")
  assert.equal(entryHref("portofolio", {}), null)
})

test("dates render in WIT; a plain date stays that day", () => {
  assert.equal(longDate("2026-11-20"), "20 November 2026")
  // 16:00 UTC on 19 Nov is 20 Nov 01:00 WIT.
  assert.equal(longDate("2026-11-19T16:00:00Z"), "20 November 2026")
  assert.equal(longDate("bukan tanggal"), "")
})

test("jobs close on open=false or after the deadline day (WIT)", () => {
  const now = new Date("2027-01-31T14:00:00Z") // 23.00 WIT on 31 Jan
  assert.equal(isOpen({ deadline: "2027-01-31" }, now), true)
  assert.equal(isOpen({ deadline: "2027-01-30" }, now), false)
  assert.equal(isOpen({ deadline: "2027-02-01", open: false }, now), false)
  assert.equal(isOpen({}, now), true)
})

test("rupiah, tracking code, phone and JSON-LD", () => {
  assert.equal(rupiah(7500000), "Rp7.500.000")
  assert.equal(rupiah("x"), "")
  assert.equal(rupiah(-1), "")
  assert.match(trackingCode(new Date("2026-12-06T12:00:00Z"), () => 0), /^261206-AAAAA$/)
  assert.equal(validPhone("0812 3456 7890"), true)
  assert.equal(validPhone("+62 812-3456-789"), true)
  assert.equal(validPhone("12345"), false)
  assert.equal(sanitizeJsonLd({ a: "</script>" }), '{"a":"\\u003c/script>"}')
})
