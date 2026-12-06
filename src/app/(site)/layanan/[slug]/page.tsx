import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, CheckCircle2, Clock, Wallet } from "lucide-react"
import { entryId, getService, projectsWith } from "@/lib/agency/api"
import { rupiah, tagList } from "@/lib/agency/format"
import { mediaUrl } from "@/lib/sacms/content"
import { obj, str, CmsIcon } from "@/components/sacms/blocks/shared"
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
  const res = await getService(slug)
  if (res.status !== "ok") return {}
  const s = res.entry
  const meta = obj(s.seo)
  const title = str(meta.meta_title) || str(s.title)
  const description = str(meta.meta_description) || summaryOf(s, "summary", "body") || undefined
  const image = mediaUrl(meta.og_image) ?? mediaUrl(s.cover)
  return {
    title,
    description,
    alternates: { canonical: `/layanan/${slug}` },
    robots: meta.no_index === true ? { index: false } : undefined,
    openGraph: { title, description, images: image ? [{ url: image }] : [{ url: "/og", width: 1200, height: 630 }] },
  }
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const res = await getService(slug)
  if (res.status === "error") return <ErrorState message={res.message} />
  if (res.status === "empty") notFound()
  const s = res.entry
  const cover = mediaUrl(s.cover)
  const price = rupiah(s.price_from)
  const deliverables = tagList(s.deliverables)
  const related = await projectsWith({ serviceId: entryId(s) })
  const projects = related.status === "ok" ? related.items.slice(0, 2) : []
  return (
    <div className="flex flex-col gap-12">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: str(s.title), ...(summaryOf(s, "summary") ? { description: summaryOf(s, "summary") } : {}), areaServed: "Papua Tengah", ...(price ? { offers: { "@type": "Offer", priceCurrency: "IDR", price: s.price_from } } : {}) }} />
      <Crumbs trail={[{ href: "/layanan", label: "Layanan" }]} current={str(s.title)} />
      <header className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-end">
        <div className="flex flex-col gap-4">
          <span className="flex size-12 items-center justify-center rounded-md bg-primary/10 text-primary [&_svg]:size-6"><CmsIcon name={s.icon} /></span>
          <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">{str(s.title)}</h1>
          {hasText(s.summary) && <p className="max-w-2xl text-pretty text-lg text-muted-foreground md:text-xl"><CmsText value={s.summary} /></p>}
        </div>
        {(price || str(s.duration)) && (
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {price && <Fact icon={<Wallet />} label="Harga mulai"><span className="tabular-nums">{price}</span></Fact>}
            {str(s.duration) && <Fact icon={<Clock />} label="Perkiraan durasi">{str(s.duration)}</Fact>}
          </dl>
        )}
      </header>
      {cover && <MediaImage url={cover} alt="" className="aspect-[21/9] rounded-2xl" />}
      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        {str(s.body) ? <RichText html={str(s.body)} className={PROSE} /> : <div />}
        <aside className="flex flex-col gap-6">
          {deliverables.length > 0 && (
            <section className="flex flex-col gap-3 rounded-xl border bg-card p-6 text-card-foreground">
              <h2 className="text-lg font-semibold">Yang Anda terima</h2>
              <ul className="flex flex-col gap-2">
                {deliverables.map((d) => <li key={d} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{d}</li>)}
              </ul>
            </section>
          )}
          <Button asChild size="lg"><Link href={{ pathname: "/mulai-proyek", query: { layanan: slug } }}>Diskusikan layanan ini<ArrowRight aria-hidden /></Link></Button>
        </aside>
      </div>
      {projects.length > 0 && (
        <section className="flex flex-col gap-6" aria-labelledby="karya-terkait">
          <h2 id="karya-terkait" className="text-2xl font-bold tracking-tight md:text-3xl">Karya dengan layanan ini</h2>
          <ul className="grid gap-8 md:grid-cols-2">{projects.map((p, i) => <li key={str(p.id) || i}><ProjectCard project={p} /></li>)}</ul>
        </section>
      )}
    </div>
  )
}
