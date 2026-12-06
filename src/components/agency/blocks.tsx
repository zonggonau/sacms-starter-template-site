import Link from "next/link"
import { ArrowRight, Inbox } from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import { toRoute } from "@/lib/route"
import { listInsights, listJobs, listProjects, listServices, listTeam, siteTimeZone, type ListResult } from "@/lib/agency/api"
import { AGENCY_TYPES, isOpen } from "@/lib/agency/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { Action, ImageItem, SectionHeading, obj, str, type BlockProps } from "@/components/sacms/blocks/shared"
import * as L from "@/components/sacms/blocks/collections"
import { InsightCard, JobRow, ProjectCard, ServiceCard, TeamCard } from "@/components/agency/cards"

// Agency versions of page-section blocks, registered over the starter's in
// components/sacms/blocks/extra.ts. A list block whose `feed`
// (collection-feed) points at an agency Content Type renders the agency
// cards; any other feed, or hand-picked items, falls back to the starter block.
// - hero-section: the first block of a page is its <h1>; "background" shows
//   the photo full width under a scrim.
// - directory-section: layanan, portofolio, tim, lowongan
// - article-grid: wawasan (newest first, first one featured), portofolio

type Feed = { node: React.ReactNode; empty: boolean }
type ListPath = "/layanan" | "/portofolio" | "/tim" | "/wawasan" | "/lowongan"

const limitOf = (v: unknown, fallback: number) => {
  const n = typeof v === "number" ? v : Number(v)
  return Number.isFinite(n) && n > 0 ? Math.min(24, Math.round(n)) : fallback
}

export function HeroSection({ data, look, id }: BlockProps) {
  const align = str(data.alignment)
  const image = mediaUrl(obj(data.visual).image)
  const H = id === "b0" ? "h1" : "h2"
  const text = (onImage: boolean) => (
    <div className={cn("cms-block flex flex-col gap-6", align === "center" && "items-center text-center", align === "right" && "items-end text-right")}>
      {str(data.eyebrow) && <Badge variant={onImage ? "default" : "secondary"} className="px-3 py-1 text-sm">{str(data.eyebrow)}</Badge>}
      {str(data.heading) && <H className="max-w-4xl font-display text-4xl font-bold tracking-tight text-balance md:text-6xl lg:text-7xl">{str(data.heading)}</H>}
      {hasText(data.description) && <p className={cn("max-w-2xl text-pretty text-lg md:text-xl", onImage ? "text-white/90" : "text-muted-foreground")}><CmsText value={data.description} /></p>}
      <div className="flex flex-wrap gap-3">
        <Action value={data.primary_action} look={look} className="h-12 px-6 text-base" />
        <Action value={data.secondary_action} look={look} secondary className={cn("h-12 px-6 text-base", onImage && "border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white")} />
      </div>
    </div>
  )
  if (data.variant === "background" && image) {
    const alt = str(obj(data.visual).alt)
    return (
      <section className="relative isolate overflow-hidden rounded-2xl">
        <img src={image} alt={alt} className="absolute inset-0 -z-10 size-full object-cover" />
        {/* Scrim: keeps white text above 4.5:1 on any photo. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/55 to-black/25" aria-hidden />
        <div className="flex min-h-[30rem] items-end p-6 text-white md:min-h-[38rem] md:p-14">{text(true)}</div>
      </section>
    )
  }
  const split = data.variant === "split" && image
  return (
    <section className={cn("grid gap-8 md:gap-12", split && "md:grid-cols-2 md:items-center")}>
      {text(false)}
      {data.variant !== "text" && <ImageItem value={data.visual} className={split ? "aspect-[4/5] rounded-2xl" : "aspect-video rounded-2xl"} />}
    </section>
  )
}

function Failed({ res }: { res: ListResult }) {
  if (res.status !== "error") return null
  return (
    <Alert variant="destructive">
      <AlertTitle>Daftar tidak bisa dimuat</AlertTitle>
      <AlertDescription>{res.message}</AlertDescription>
    </Alert>
  )
}

function WithMore({ href, label, children }: { href: ListPath; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-8">
      {children}
      <div><Button asChild variant="outline"><Link href={toRoute(href)}>{label}<ArrowRight aria-hidden /></Link></Button></div>
    </div>
  )
}

function notOk(res: ListResult): Feed {
  return { node: <Failed res={res} />, empty: res.status === "empty" }
}

async function agencyFeed(feedValue: unknown): Promise<Feed | undefined> {
  const feed = obj(feedValue)
  if (feed.mode !== "collection") return undefined
  const tz = siteTimeZone()
  switch (str(feed.collection_slug).trim()) {
    case AGENCY_TYPES.services: {
      const res = await listServices()
      if (res.status !== "ok") return notOk(res)
      return { empty: false, node: <WithMore href="/layanan" label="Semua layanan"><ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{res.items.slice(0, limitOf(feed.limit, 6)).map((s, i) => <li key={str(s.id) || i}><ServiceCard service={s} index={i} /></li>)}</ul></WithMore> }
    }
    case AGENCY_TYPES.projects: {
      const res = await listProjects()
      if (res.status !== "ok") return notOk(res)
      const [first, ...rest] = res.items.slice(0, limitOf(feed.limit, 5))
      return {
        empty: false,
        node: (
          <WithMore href="/portofolio" label="Lihat semua karya">
            <div className="flex flex-col gap-10">
              <ProjectCard project={first} large />
              {rest.length > 0 && <ul className="grid gap-x-6 gap-y-10 md:grid-cols-2">{rest.map((p, i) => <li key={str(p.id) || i}><ProjectCard project={p} /></li>)}</ul>}
            </div>
          </WithMore>
        ),
      }
    }
    case AGENCY_TYPES.team: {
      const res = await listTeam()
      if (res.status !== "ok") return notOk(res)
      return { empty: false, node: <WithMore href="/tim" label="Kenali seluruh tim"><ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{res.items.slice(0, limitOf(feed.limit, 4)).map((m, i) => <li key={str(m.id) || i}><TeamCard member={m} /></li>)}</ul></WithMore> }
    }
    case AGENCY_TYPES.insights: {
      const res = await listInsights(1, undefined, limitOf(feed.limit, 3))
      if (res.status !== "ok") return notOk(res)
      return { empty: false, node: <WithMore href="/wawasan" label="Baca wawasan lainnya"><ul className="grid gap-6 md:grid-cols-3">{res.items.map((n, i) => <li key={str(n.id) || i}><InsightCard insight={n} timeZone={tz} /></li>)}</ul></WithMore> }
    }
    case AGENCY_TYPES.jobs: {
      const res = await listJobs()
      if (res.status !== "ok") return notOk(res)
      const open = res.items.filter((j) => isOpen(j, new Date(), tz)).slice(0, limitOf(feed.limit, 3))
      if (open.length === 0) return { empty: true, node: null }
      return { empty: false, node: <WithMore href="/lowongan" label="Semua lowongan"><ul className="flex flex-col gap-3">{open.map((j, i) => <JobRow key={str(j.id) || i} job={j} timeZone={tz} />)}</ul></WithMore> }
    }
    default:
      return undefined
  }
}

async function AgencyList({ props, fallback }: { props: BlockProps; fallback: (p: BlockProps) => React.ReactNode | Promise<React.ReactNode> }) {
  const res = await agencyFeed(props.data.feed)
  if (!res) return fallback(props)
  const state = obj(props.data.state)
  return (
    <section id={props.id} className="cms-block flex scroll-mt-20 flex-col gap-8">
      <SectionHeading value={props.data.intro} />
      {res.empty ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
            <EmptyTitle>{str(state.empty_title) || "Belum ada isi"}</EmptyTitle>
            {hasText(state.empty_message) && <EmptyDescription><CmsText value={state.empty_message} /></EmptyDescription>}
          </EmptyHeader>
        </Empty>
      ) : res.node}
    </section>
  )
}

export function DirectorySection(props: BlockProps) {
  return <AgencyList props={props} fallback={L.DirectorySection} />
}

export function ArticleGrid(props: BlockProps) {
  return <AgencyList props={props} fallback={L.ArticleGrid} />
}
