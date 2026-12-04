/** Up to two initials for an avatar fallback ("Rina Contoh" → "RC"). */
export function initials(text: string): string {
  const parts = text.split(/[\s@._-]+/).filter(Boolean)
  return parts.slice(0, 2).map((part) => part[0]!.toUpperCase()).join("") || "?"
}
