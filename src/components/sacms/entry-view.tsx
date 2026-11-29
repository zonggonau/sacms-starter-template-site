import { mediaUrl } from "@/lib/sacms/content"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { RichText } from "@/components/sacms/rich-text"
import { MediaImage } from "@/components/sacms/media"
import { PageSections, Sections, type ButtonLook } from "@/components/sacms/sections"
import {
  ArticleByline, ArticleNotes, Breadcrumbs, CommercePolicyLinks, ProductDetails, ServiceDetail,
} from "@/components/sacms/blocks/detail"
import { Action, NO_LOOK, formatDate, obj, phoneParts, safeUrl, str, type Data } from "@/components/sacms/blocks/shared"
import { RelatedContent } from "@/components/sacms/blocks/content"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { plainText } from "@/lib/sanitize"
import { CmsText, hasText } from "@/components/sacms/cms-text"

// Generic detail page for one Content Type entry. Content Types differ per
// workspace, so this reads the common field names (title, date, cover,
// summary, body) and recognises SaCMS's detail Components by their shape:
// a field holding an article-byline, product-details, service-detail, … is
// drawn with its renderer from blocks/detail.tsx, and a page-sections field
// (or a repeater of blocks) with the homepage block renderers. Fields it does
// not recognise are left out: give a Content Type with custom fields its own
// page component.

const TITLE = ["title", "name", "judul", "nama"]
const SUMMARY = ["summary", "excerpt", "ringkasan"]
const BODY = ["body", "content", "isi", "description", "deskripsi"]
const COVER = ["cover", "image", "thumbnail", "gambar", "foto"]
const DATE = ["published_at", "date", "tanggal"]

const pickKey = (e: Data, keys: string[]) => keys.find((k) => e[k] != null && e[k] !== "")
const isHtml = (s: string) => /<[a-z][\s\S]*>/i.test(s)

export function entryTitle(e: Data): string {
  const k = pickKey(e, TITLE)
  return k ? str(e[k]) : ""
}

export function entrySummary(e: Data): string {
  const k = pickKey(e, SUMMARY) ?? pickKey(e, BODY)
  return k ? plainText(e[k]).slice(0, 200) : ""
}

/** A media field (plain URL) or an image-item component ({ image, alt }). */
export function entryCover(e: Data): { url: string; alt: string } | null {
  const k = pickKey(e, COVER)
  if (!k) return null
  const v = e[k]
  const url = mediaUrl(v) ?? mediaUrl(obj(v).image)
  return url ? { url, alt: str(obj(v).alt) } : null
}

type Kind = "byline" | "notes" | "product" | "service" | "policy" | "breadcrumb" | "related" | "page" | "blocks" | null

function kindOf(v: unknown): Kind {
  if (Array.isArray(v)) return v.some((x) => obj(x).__component) ? "blocks" : null
  const o = obj(v)
  if (Object.keys(o).length === 0) return null
  if (Array.isArray(o.sections)) return "page"
  if (typeof o.author === "string") return "byline"
  if ("specs" in o || "photos" in o || "shipping_note" in o) return "product"
  if ("requirements" in o || "eligibility" in o || "processing_time" in o || "fee_label" in o) return "service"
  if ("sources" in o || "corrections" in o || "editor_note" in o) return "notes"
  if (["shipping", "returns", "payment", "support"].some((k) => obj(o[k]).href)) return "policy"
  if (typeof o.current_label === "string") return "breadcrumb"
  if (Array.isArray(o.items) && o.items.some((i) => obj(obj(i).link).href)) return "related"
  return null
}

const EVENT_MODE: Record<string, string> = { onsite: "Luring", online: "Daring", hybrid: "Hibrida" }

/** Plain fields of the starter's Content Types that are not prose: event
 * time and place, product price, document file, directory contact. Each row
 * appears only when its field is filled. */
function EntryFacts({ entry, look }: { entry: Data; look: ButtonLook }) {
  const rows: { label: string; value: React.ReactNode }[] = []
  const start = formatDate(entry.starts_at, { time: true })
  const end = formatDate(entry.ends_at, { time: true })
  if (start) rows.push({ label: "Waktu", value: end ? `${start} – ${end}` : start })
  if (str(entry.venue)) rows.push({ label: "Lokasi", value: str(entry.venue) })
  if (EVENT_MODE[str(entry.event_mode)]) rows.push({ label: "Jenis acara", value: EVENT_MODE[str(entry.event_mode)] })
  const online = safeUrl(entry.online_url)
  if (online) rows.push({ label: "Tautan daring", value: <a href={online} target="_blank" rel="noreferrer" className="underline underline-offset-4">{online}</a> })
  if (str(entry.price_label)) rows.push({ label: "Harga", value: str(entry.price_label) })
  if (str(entry.availability)) rows.push({ label: "Ketersediaan", value: str(entry.availability) })
  const published = formatDate(entry.published_on)
  if (published) rows.push({ label: "Tanggal terbit", value: published })
  const website = safeUrl(entry.website)
  if (website) rows.push({ label: "Website", value: <a href={website} target="_blank" rel="noreferrer" className="underline underline-offset-4">{website}</a> })
  const contact = obj(entry.contact)
  if (str(contact.address)) rows.push({ label: "Alamat", value: <span className="whitespace-pre-line">{plainText(contact.address)}</span> })
  const phone = phoneParts(contact.phone)
  if (phone) rows.push({ label: "Telepon", value: <a href={`tel:${phone.digits}`} className="underline underline-offset-4">{phone.label}</a> })
  if (/^[^\s@<>]+@[^\s@<>]+$/.test(str(contact.email))) rows.push({ label: "Email", value: <a href={`mailto:${str(contact.email)}`} className="underline underline-offset-4">{str(contact.email)}</a> })
  const point = obj(entry.point)
  const lat = typeof point.lat === "number" ? point.lat : NaN
  const lng = typeof point.lng === "number" ? point.lng : NaN
  if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    rows.push({ label: "Peta", value: <a href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">Lihat di peta</a> })
  }
  const file = safeUrl(entry.file)
  const action = obj(entry.action)
  if (!rows.length && !file && !str(action.url)) return null
  return (
    <Card className="max-w-3xl">
      <CardContent className="flex flex-col gap-4">
        {rows.length > 0 && (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[10rem_1fr]">
            {rows.map((r) => (
              <div key={r.label} className="contents">
                <dt className="text-sm text-muted-foreground">{r.label}</dt>
                <dd className="text-sm">{r.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {(file || str(action.url)) && (
          <div className="flex flex-wrap gap-3">
            {file && (
              <Button asChild>
                <a href={file} download>Unduh berkas{str(entry.file_label) ? ` (${str(entry.file_label)})` : ""}</a>
              </Button>
            )}
            <Action value={entry.action} look={look} secondary={!!file} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function EntryView({ entry, type, typeName, look = NO_LOOK }: { entry: Data; type: string; typeName: string; look?: ButtonLook }) {
  const title = entryTitle(entry)
  const cover = entryCover(entry)
  const summaryKey = pickKey(entry, SUMMARY)
  const bodyKey = pickKey(entry, BODY)
  const dateKey = pickKey(entry, DATE)
  const category = str(entry.category) || str(entry.kategori)
  const props = (data: unknown) => ({ data: obj(data), look, id: "entry", query: {} })

  // Detail Components found on the entry, in field order.
  const found = Object.entries(entry).map(([k, v]) => ({ key: k, kind: kindOf(v), value: v })).filter((f) => f.kind)
  const of = (kind: Kind) => found.filter((f) => f.kind === kind)
  const ownBreadcrumb = of("breadcrumb")[0]

  return (
    <article className="flex flex-col gap-8">
      {ownBreadcrumb ? (
        <Breadcrumbs {...props(ownBreadcrumb.value)} />
      ) : (
        <Breadcrumbs {...props({ ancestors: [{ label: "Beranda", href: "/" }, { label: typeName, href: `/${type}` }], current_label: title || typeName })} />
      )}

      <header className="cms-block flex max-w-3xl flex-col gap-4">
        {category && <Badge variant="secondary" className="w-fit">{category}</Badge>}
        {title && <h1 className="text-4xl font-bold tracking-tight text-balance">{title}</h1>}
        {summaryKey && hasText(entry[summaryKey]) && <p className="text-lg text-muted-foreground"><CmsText value={entry[summaryKey]} /></p>}
        {of("byline").map((f) => <ArticleByline key={f.key} {...props(f.value)} />)}
        {!of("byline").length && dateKey && <p className="text-sm text-muted-foreground">{formatDate(entry[dateKey], { time: dateKey !== "date" })}</p>}
      </header>

      {cover && <MediaImage url={cover.url} alt={cover.alt} className="aspect-[21/9]" />}

      {bodyKey && (
        <div className="max-w-3xl">
          {isHtml(str(entry[bodyKey])) ? <RichText html={str(entry[bodyKey])} /> : <p className="whitespace-pre-line">{str(entry[bodyKey])}</p>}
        </div>
      )}

      <EntryFacts entry={entry} look={look} />
      {of("product").map((f) => <ProductDetails key={f.key} {...props(f.value)} />)}
      {of("service").map((f) => <ServiceDetail key={f.key} {...props(f.value)} />)}
      {of("page").map((f) => <PageSections key={f.key} value={f.value} look={look} />)}
      {of("blocks").map((f) => <div key={f.key} className="page-sections flex flex-col gap-16"><Sections value={f.value} look={look} /></div>)}

      {(of("policy").length > 0 || of("notes").length > 0) && <Separator />}
      {of("policy").map((f) => <CommercePolicyLinks key={f.key} {...props(f.value)} />)}
      {of("notes").map((f) => <ArticleNotes key={f.key} {...props(f.value)} />)}
      {of("related").map((f) => <RelatedContent key={f.key} {...props(f.value)} />)}
    </article>
  )
}
