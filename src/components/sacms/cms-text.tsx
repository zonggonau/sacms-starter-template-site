import ReactMarkdown, { type Components } from "react-markdown"
import { inlineHtml, looksHtml, looksMarkdown, plainText } from "@/lib/sanitize"

// <CmsText> renders a short CMS field (textarea, or a text field that holds
// HTML or Markdown) inside any parent, including <p>, <CardDescription> and
// <figcaption>:
// - HTML ("<p>Konten&nbsp;Beranda</p>") is sanitized; each paragraph becomes
//   a <span class="cms-line"> (no <p> inside <p>).
// - Markdown (**tebal**, [tautan](/x), "- item") renders through
//   react-markdown with the same inline-safe elements. Raw HTML in it is ignored.
// - Plain text keeps its line breaks.
// Long-form fields (richText) still go through <RichText>.

const line = ({ children }: { children?: React.ReactNode }) => <span className="cms-line">{children}</span>
const MD: Components = {
  p: line, h1: line, h2: line, h3: line, h4: line, h5: line, h6: line, blockquote: line, pre: line,
  li: ({ children }) => <span className="cms-line cms-li">{children}</span>,
  ul: ({ children }) => <>{children}</>,
  ol: ({ children }) => <>{children}</>,
  img: () => null,
  hr: () => null,
}

export function CmsText({ value, className }: { value: unknown; className?: string }) {
  const s = typeof value === "string" ? value.trim() : ""
  if (!s) return null
  const cls = className ? `cms-text ${className}` : "cms-text"
  if (looksHtml(s)) {
    const html = inlineHtml(s)
    return html ? <span className={cls} dangerouslySetInnerHTML={{ __html: html }} /> : null
  }
  if (looksMarkdown(s)) {
    return (
      <span className={cls}>
        <ReactMarkdown components={MD}>{s}</ReactMarkdown>
      </span>
    )
  }
  return <span className={`${cls} whitespace-pre-line`}>{s}</span>
}

/** True when a field has visible text (an HTML value like "<p></p>" does not). */
export function hasText(value: unknown): boolean {
  return plainText(value) !== ""
}
