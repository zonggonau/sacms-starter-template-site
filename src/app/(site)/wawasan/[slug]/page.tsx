import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CalendarDays, Clock, PenLine } from "lucide-react"
import { getInsight, listInsights, siteTimeZone } from "@/lib/agency/api"
import { INSIGHT_CATEGORY, labelOf, longDate, relationRecord, tagList } from "@/lib/agency/format"
import { mediaUrl } from "@/lib/sacms/content"
import { obj, str } from "@/components/sacms/blocks/shared"
import { Badge } from "@/components/ui/badge"
import { MediaImage } from "@/components/sacms/media"
import { RichText } from "@/components/sacms/rich-text"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { ErrorState } from "@/components/sacms/state"
import { InsightCard, summaryOf } from "@/components/agency/cards"
import { Crumbs, JsonLd, PROSE } from "@/components/agency/ui"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const res = await getInsight(slug)
  if (res.status !== "ok") return {}
  const n = res.entry
  const meta = obj(n.seo)
  const title = str(meta.meta_title) || str(n.title)
  const description = str(meta.meta_description) || summaryOf(n, "excerpt", "content") || undefined
  const image = mediaUrl(meta.og_image) ?? mediaUrl(n.cover)
  return {
    title,
    description,
    alternates: { canonical: `/wawasan/${slug}` },
    robots: meta.no_index === true ? { index: false } : undefined,
    openGraph: { type: "article", title, description, publishedTime: str(n.published_date) || undefined, images: image ? [{ url: image }] : [{ url: "/og", width: 1200, height: 630 }] },
  }
}

export default async function InsightPage({ params }: Props) {
  const { slug } = await params
  const res = await getInsight(slug)
  if (res.status === "error") return <ErrorState message={res.message} />
  if (res.status === "empty") notFound()
  const n = res.entry
  const tz = siteTimeZone()
  const cover = mediaUrl(n.cover)
  const author = relationRecord(n.author)
  const tags = tagList(n.tags)
  const more = await listInsights(1, undefined, 4)
  const others = more.status === "ok" ? more.items.filter((o) => o.slug !== n.slug).slice(0, 3) : []
  return (
    <div className="flex flex-col gap-10">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: str(n.title),
        ...(str(n.published_date) ? { datePublished: str(n.published_date) } : {}),
        ...(cover ? { image: [cover] } : {}),
        ...(author && str(author.name) ? { author: { "@type": "Person", name: str(author.name) } } : {}),
      }} />
      <Crumbs trail={[{ href: "/wawasan", label: "Wawasan" }]} current={str(n.title)} />
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {labelOf(INSIGHT_CATEGORY, n.category) && <Badge variant="secondary">{labelOf(INSIGHT_CATEGORY, n.category)}</Badge>}
            {longDate(n.published_date, tz) && <span className="flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden /><time dateTime={str(n.published_date)}>{longDate(n.published_date, tz)}</time></span>}
            {author && str(author.name) && <span className="flex items-center gap-1.5"><PenLine className="size-4" aria-hidden />{str(author.name)}{str(author.role) && `, ${str(author.role)}`}</span>}
            {typeof n.reading_minutes === "number" && <span className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{n.reading_minutes} menit baca</span>}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-balance md:text-5xl">{str(n.title)}</h1>
          {hasText(n.excerpt) && <p className="text-pretty text-lg text-muted-foreground md:text-xl"><CmsText value={n.excerpt} /></p>}
        </header>
        {cover && <MediaImage url={cover} alt="" className="aspect-[16/9]" />}
        {str(n.content) && <RichText html={str(n.content)} className={PROSE} />}
        {tags.length > 0 && (
          <footer className="flex flex-wrap items-center gap-2 border-t pt-6 text-sm">
            {tags.map((t) => <Badge key={t} variant="secondary">#{t}</Badge>)}
          </footer>
        )}
      </article>
      {others.length > 0 && (
        <section className="flex flex-col gap-5 border-t pt-10" aria-labelledby="tulisan-lain">
          <h2 id="tulisan-lain" className="text-2xl font-bold tracking-tight">Tulisan lainnya</h2>
          <ul className="grid gap-5 md:grid-cols-3">{others.map((o, i) => <li key={str(o.id) || i}><InsightCard insight={o} timeZone={tz} /></li>)}</ul>
        </section>
      )}
    </div>
  )
}
