import { plainText } from "@/lib/sanitize"

// Fields that usually name an entry, in order of preference.
const TITLE_FIELDS = ["title", "name", "judul", "nama", "heading", "label", "question", "email", "slug"]

/** A readable title for any entry, from its most name-like field. */
export function entryTitle(entry: Record<string, unknown>): string {
  // Then prefixed names such as "nama_kategori".
  const prefixed = Object.keys(entry).filter((k) => /^(title|name|judul|nama)_/.test(k))
  for (const field of [...TITLE_FIELDS.slice(0, -1), ...prefixed, "slug"]) {
    const text = plainText(entry[field])
    if (text) return text.length > 120 ? `${text.slice(0, 117)}…` : text
  }
  const id = entry.documentId ?? entry.id
  return typeof id === "string" && id ? id : "(tanpa judul)"
}
