import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, Building2, CalendarDays, ExternalLink, MapPin, Quote } from "lucide-react"
import { getProject, listProjects } from "@/lib/agency/api"
import { AGENCY_TYPES, LOCATION, SECTOR, entryHref, labelOf, relationRecords, tagList } from "@/lib/agency/format"
import { mediaUrl } from "@/lib/sacms/content"
import { toRoute } from "@/lib/route"
import { obj, safeUrl, str } from "@/components/sacms/blocks/shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MediaImage } from "@/components/sacms/media"
import { RichText } from "@/components/sacms/rich-text"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { ErrorState } from "@/components/sacms/state"
import { ProjectCard, summaryOf } from "@/components/agency/cards"
import { Crumbs, Fact, JsonLd, PROSE } from "@/components/agency/ui"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const res = await getProject(slug)
  if (res.status !== "ok") return {}
  const p = res.entry
  const meta = obj(p.seo)
  const title = str(meta.meta_title) || str(p.title)
  const description = str(meta.meta_description) || summaryOf(p, "summary", "result") || undefined
  const image = mediaUrl(meta.og_image) ?? mediaUrl(p.cover)
  return {
    title,
    description,
    alternates: { canonical: `/portofolio/${slug}` },
    robots: meta.no_index === true ? { index: false } : undefined,
    openGraph: { title, description, images: image ? [{ url: image }] : [{ url: "/og", width: 1200, height: 630 }] },
  }
}

const SECTIONS = [["challenge", "Tantangan"], ["solution", "Solusi"], ["result", "Hasil"]] as const

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const res = await getProject(slug)
  if (res.status === "error") return <ErrorState message={res.message} />
  if (res.status === "empty") notFound()
  const p = res.entry
  const cover = mediaUrl(p.cover)
  const gallery = (Array.isArray(p.gallery) ? p.gallery : []).map(mediaUrl).filter((u): u is string => !!u && u !== cover)
  const services = relationRecords(p.services)
  const metrics = tagList(p.metrics)
  const link = safeUrl(p.project_url)
  const all = await listProjects()
  const others = all.status === "ok" ? all.items.filter((o) => o.slug !== p.slug).slice(0, 2) : []
  return (
    <div className="flex flex-col gap-12">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CreativeWork", name: str(p.title), ...(summaryOf(p, "summary") ? { abstract: summaryOf(p, "summary") } : {}), ...(cover ? { image: [cover] } : {}), ...(typeof p.year === "number" ? { dateCreated: String(p.year) } : {}), ...(labelOf(LOCATION, p.location) ? { locationCreated: labelOf(LOCATION, p.location) } : {}) }} />
      <Crumbs trail={[{ href: "/portofolio", label: "Portofolio" }]} current={str(p.title)} />
      <header className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          {labelOf(SECTOR, p.sector) && <Badge variant="secondary">{labelOf(SECTOR, p.sector)}</Badge>}
          {services.map((s) => {
            const href = entryHref(AGENCY_TYPES.services, s)
            return href ? <Badge key={str(s.id) || href} asChild variant="outline"><Link href={toRoute(href)}>{str(s.title)}</Link></Badge> : null
          })}
        </div>
        <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-balance md:text-6xl">{str(p.title)}</h1>
        {hasText(p.summary) && <p className="max-w-3xl text-pretty text-lg text-muted-foreground md:text-xl"><CmsText value={p.summary} /></p>}
        <dl className="grid gap-3 sm:grid-cols-3">
          {str(p.client) && <Fact icon={<Building2 />} label="Klien">{str(p.client)}</Fact>}
          {labelOf(LOCATION, p.location) && <Fact icon={<MapPin />} label="Lokasi">{labelOf(LOCATION, p.location)}</Fact>}
          {typeof p.year === "number" && <Fact icon={<CalendarDays />} label="Tahun"><span className="tabular-nums">{p.year}</span></Fact>}
        </dl>
      </header>
      {cover && <MediaImage url={cover} alt="" className="aspect-[16/9] rounded-2xl" />}
      {metrics.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-3" aria-label="Angka hasil">
          {metrics.map((m) => <li key={m} className="rounded-xl bg-secondary p-6 font-display text-xl font-semibold text-secondary-foreground">{m}</li>)}
        </ul>
      )}
      <div className="flex flex-col gap-10">
        {SECTIONS.map(([field, label]) => str(p[field]) && (
          <section key={field} className="grid gap-4 md:grid-cols-[12rem_1fr]">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">{label}</h2>
            <RichText html={str(p[field])} className={PROSE} />
          </section>
        ))}
      </div>
      {hasText(p.testimonial_quote) && (
        <figure className="flex flex-col gap-4 rounded-2xl border bg-card p-8 text-card-foreground md:p-12">
          <Quote className="size-8 text-primary" aria-hidden />
          <blockquote className="font-display text-2xl font-semibold text-balance md:text-3xl"><CmsText value={p.testimonial_quote} /></blockquote>
          {str(p.testimonial_author) && <figcaption className="text-muted-foreground">{str(p.testimonial_author)}</figcaption>}
        </figure>
      )}
      {gallery.length > 0 && (
        <section aria-labelledby="galeri" className="flex flex-col gap-4">
          <h2 id="galeri" className="sr-only">Galeri proyek</h2>
          <ul className="grid gap-4 md:grid-cols-2">{gallery.map((u) => <li key={u}><MediaImage url={u} alt="" className="aspect-[4/3]" /></li>)}</ul>
        </section>
      )}
      <div className="flex flex-wrap gap-3">
        {link && <Button asChild variant="outline"><a href={link} target="_blank" rel="noreferrer"><ExternalLink aria-hidden />Lihat hasil proyek<span className="sr-only"> (membuka tab baru)</span></a></Button>}
        <Button asChild><Link href="/mulai-proyek">Punya proyek serupa? Mari bicara<ArrowRight aria-hidden /></Link></Button>
      </div>
      {others.length > 0 && (
        <section className="flex flex-col gap-6 border-t pt-10" aria-labelledby="karya-lain">
          <h2 id="karya-lain" className="text-2xl font-bold tracking-tight">Karya lainnya</h2>
          <ul className="grid gap-8 md:grid-cols-2">{others.map((o, i) => <li key={str(o.id) || i}><ProjectCard project={o} /></li>)}</ul>
        </section>
      )}
    </div>
  )
}
