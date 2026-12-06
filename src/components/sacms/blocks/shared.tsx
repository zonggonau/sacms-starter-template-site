import Link from "next/link"
import * as Lucide from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import type { ThemeOutput } from "@/lib/theme/settings"
import { Button } from "@/components/ui/button"
import { MediaImage } from "@/components/sacms/media"
import { readSiteSettings, siteLabels } from "@/lib/sacms/site"
import { toRoute } from "@/lib/route"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { plainText } from "@/lib/sanitize"

// Shared pieces for every block renderer. Everything here reads CMS values
// defensively (a field can be missing, null or the wrong shape) and styles
// only through shadcn components and theme tokens, so a change in
// site-settings → theme restyles every block at once.

export type Data = Record<string, unknown>

export const str = (v: unknown) => (typeof v === "string" ? v : "")
export { plainText }
export const obj = (v: unknown): Data => (v && typeof v === "object" && !Array.isArray(v) ? (v as Data) : {})
export const list = (v: unknown): Data[] => (Array.isArray(v) ? v.map(obj) : v && typeof v === "object" ? [obj(v)] : [])
export const num = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN
  return Number.isFinite(n) ? n : null
}

/** padding_inline / padding_block (px) of site-header or site-footer as an
 * inline style; clamped so a typo cannot break the layout. Empty → {}. */
export function paddingStyle(data: Data): React.CSSProperties {
  const clamp = (v: unknown, max: number) => {
    const n = num(v)
    return n === null ? null : Math.max(0, Math.min(max, Math.round(n)))
  }
  const x = clamp(data.padding_inline, 96)
  const y = clamp(data.padding_block, 96)
  return { ...(x !== null ? { paddingInline: x } : {}), ...(y !== null ? { paddingBlock: y } : {}) }
}

/** Default button look from site-settings → theme → button_style. */
export type ButtonLook = ThemeOutput["button"]
export const NO_LOOK: ButtonLook = { variant: null, size: null }

export interface BlockProps {
  data: Data
  look: ButtonLook
  /** Stable id for this block on the page ("b0", "b1"…): anchor target and
   * prefix of its URL parameters (search, filters, page). */
  id: string
  /** The page's URL search parameters. */
  query: Record<string, string>
}

/** Only same-site paths, anchors, http(s), mailto and tel: never javascript:. */
export function safeHref(v: unknown): string | null {
  const href = str(v).trim()
  if (!href) return null
  if ((href.startsWith("/") && !href.startsWith("//")) || href.startsWith("#")) return href
  return /^(https?:|mailto:|tel:)/i.test(href) ? href : null
}

/** http(s) only, for media and embeds. */
export function safeUrl(v: unknown): string | null {
  const href = safeHref(v)
  return href && (/^https?:/i.test(href) || href.startsWith("/")) ? href : null
}

/** Screen-reader note for a link that opens a new tab: site-settings →
 * accessibility → new_tab_hint. site-settings is cached per request. */
export async function NewTabHint() {
  const { newTab } = siteLabels(await readSiteSettings())
  return <span className="sr-only"> {newTab}</span>
}

function SmartLink({ href, newTab, children, className }: { href: string; newTab?: boolean; children: React.ReactNode; className?: string }) {
  if (href.startsWith("/") && !newTab) return <Link href={toRoute(href)} className={className}>{children}</Link>
  return (
    <a href={href} className={className} {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}>
      {children}
      {newTab && <NewTabHint />}
    </a>
  )
}

/** A SaCMS "button" field: { text, url, target? }. A secondary action stays
 * outline so a pair still reads as primary/secondary. */
export function Action({ value, look, secondary = false, className }: { value: unknown; look: ButtonLook; secondary?: boolean; className?: string }) {
  const button = obj(value)
  const href = safeHref(button.url)
  const text = str(button.text)
  if (!href || !text) return null
  return (
    <Button asChild variant={secondary ? "outline" : (look.variant ?? "default")} size={look.size ?? "default"} className={className}>
      <SmartLink href={href} newTab={button.target === "_blank"}>{text}</SmartLink>
    </Button>
  )
}

/** A "link-item" component: { label, href, new_tab, icon }. */
export function LinkItem({ value, variant = "link", className }: { value: unknown; variant?: "link" | "outline" | "ghost" | "default"; className?: string }) {
  const link = obj(value)
  const href = safeHref(link.href)
  const label = str(link.label)
  if (!href || !label) return null
  return (
    <Button asChild variant={variant} className={cn(variant === "link" && "h-auto p-0", className)}>
      <SmartLink href={href} newTab={link.new_tab === true}>
        <CmsIcon name={link.icon} />
        {label}
      </SmartLink>
    </Button>
  )
}

/** An "icon" field: a Lucide icon name such as "Star" or "Home". Unknown
 * names render nothing. */
export function CmsIcon({ name, className }: { name: unknown; className?: string }) {
  const key = str(name)
  if (!/^[A-Z][A-Za-z0-9]{1,40}$/.test(key)) return null
  const Icon = (Lucide as unknown as Record<string, unknown>)[key]
  if (!Icon || (typeof Icon !== "object" && typeof Icon !== "function")) return null
  const Component = Icon as React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  return <Component className={className} aria-hidden />
}

/** An "image-item" component: { image, alt, caption, credit, is_decorative }. */
export function ImageItem({ value, className, figureClassName }: { value: unknown; className?: string; figureClassName?: string }) {
  const item = obj(value)
  const url = mediaUrl(item.image)
  if (!url) return null
  const caption = hasText(item.caption)
  const credit = str(item.credit)
  return (
    <figure className={cn("flex flex-col gap-2", figureClassName)}>
      <MediaImage url={url} alt={item.is_decorative ? "" : plainText(item.alt)} className={className} position={item.object_position} />
      {(caption || credit) && (
        <figcaption className="text-sm text-muted-foreground">
          {caption && <CmsText value={item.caption} />}
          {caption && credit ? " · " : ""}
          {credit}
        </figcaption>
      )}
    </figure>
  )
}

/** A "section-heading" component: { eyebrow, heading, description }. */
export function SectionHeading({ value, as = "h2", className }: { value: unknown; as?: "h1" | "h2"; className?: string }) {
  const h = obj(value)
  if (!str(h.heading) && !hasText(h.description)) return null
  const H = as
  return (
    <div className={cn("cms-block flex max-w-3xl flex-col gap-3", className)}>
      {/* Agency template: the eyebrow is a pill, the heading a bold display line. */}
      {str(h.eyebrow) && <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold tracking-wide text-primary"><span className="size-1.5 rounded-full bg-primary" aria-hidden />{str(h.eyebrow)}</p>}
      {str(h.heading) && <H className="font-display text-3xl font-bold tracking-tight text-balance md:text-4xl">{str(h.heading)}</H>}
      {hasText(h.description) && <p className="text-pretty text-muted-foreground md:text-lg"><CmsText value={h.description} /></p>}
    </div>
  )
}

/** A plain heading text field, styled like SectionHeading. */
export function Title({ text, className }: { text: unknown; className?: string }) {
  if (!str(text)) return null
  return <h2 className={cn("text-2xl font-semibold tracking-tight text-balance md:text-3xl", className)}>{str(text)}</h2>
}

const DESKTOP: Record<string, string> = { "1": "md:grid-cols-1", "2": "md:grid-cols-2", "3": "md:grid-cols-3", "4": "md:grid-cols-4" }
const MOBILE: Record<string, string> = { "1": "grid-cols-1", "2": "grid-cols-2" }

/** columns_desktop / columns_mobile selects → grid classes. */
export function gridCols(data: Data, fallbackDesktop = "3"): string {
  return cn("cms-grid grid gap-4", MOBILE[str(data.columns_mobile)] ?? "grid-cols-1", DESKTOP[str(data.columns_desktop)] ?? DESKTOP[fallbackDesktop])
}

/** card_variant select (solid | outline | elevated). The attribute tells
 * lib/theme-settings.ts not to apply the global card variant to this card. */
export function cardVariant(data: Data): { className?: string; "data-card-variant"?: string } {
  const v = str(data.card_variant)
  if (v === "solid") return { className: "border-transparent bg-muted shadow-none", "data-card-variant": v }
  if (v === "outline") return { className: "bg-transparent shadow-none", "data-card-variant": v }
  if (v === "elevated") return { className: "border-transparent shadow-md", "data-card-variant": v }
  return {}
}

// Dates are rendered on the server only, so the zone must be fixed: the
// editor's own timezone field when it is valid, else Indonesia's WIB.
const DEFAULT_ZONE = "Asia/Jakarta"

function zone(tz: unknown): string {
  const candidate = str(tz)
  if (!candidate) return DEFAULT_ZONE
  try {
    new Intl.DateTimeFormat("id-ID", { timeZone: candidate })
    return candidate
  } catch {
    return DEFAULT_ZONE
  }
}

export function formatDate(v: unknown, opts: { time?: boolean; timeZone?: unknown } = {}): string {
  const raw = str(v)
  if (!raw) return ""
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    ...(opts.time ? { timeStyle: "short" } : {}),
    timeZone: opts.time ? zone(opts.timeZone) : "UTC",
  }).format(date)
}

/** A "currency" field: a number, always IDR. */
export function formatIDR(v: unknown): string {
  const n = num(v)
  return n === null ? "" : new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n)
}

/** A "phone" field: { code, number } (or a plain string). */
export function phoneParts(v: unknown): { label: string; digits: string } | null {
  if (typeof v === "string") {
    const digits = v.replace(/[^\d+]/g, "")
    return digits ? { label: v, digits } : null
  }
  const p = obj(v)
  const code = str(p.code).replace(/[^\d]/g, "")
  const number = str(p.number).replace(/[^\d]/g, "").replace(/^0+/, "")
  if (!number) return null
  const digits = code ? `+${code}${number}` : number
  return { label: code ? `+${code} ${number}` : number, digits }
}
