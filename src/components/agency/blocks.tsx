import Link from "next/link"
import { ArrowRight, Inbox } from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import { toRoute } from "@/lib/route"
import { listInsights, listJobs, listProjects, listServices, listTeam, siteTimeZone, type ListResult } from "@/lib/agency/api"
import { AGENCY_TYPES, isOpen } from "@/lib/agency/format"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { Action, SectionHeading, list, obj, str, type BlockProps } from "@/components/sacms/blocks/shared"
import * as L from "@/components/sacms/blocks/collections"
import { InsightCard, JobRow, ProjectCard, ServiceCard, TeamCard } from "@/components/agency/cards"

// Agency versions of page-section blocks, registered over the starter's in
// components/sacms/blocks/extra.ts. A list block whose `feed`
// (collection-feed) points at an agency Content Type renders the agency
// cards; any other feed, or hand-picked items, falls back to the starter block.
// - hero-section: the first block of a page is its <h1>; a dark gradient
//   panel with the photo framed as an app window (no photo, or variant
//   "text": centered text only).
// - stats-section, cta-banner: gradient numbers; dark closing panel.
// - directory-section: layanan, portofolio, tim, lowongan
// - article-grid: wawasan (newest first, first one featured), portofolio

type Feed = { node: React.ReactNode; empty: boolean }
type ListPath = "/layanan" | "/portofolio" | "/tim" | "/wawasan" | "/lowongan"

const limitOf = (v: unknown, fallback: number) => {
  const n = typeof v === "number" ? v : Number(v)
  return Number.isFinite(n) && n > 0 ? Math.min(24, Math.round(n)) : fallback
}

/** A heading split at its first comma or dash: the second part gets the
 * brand gradient ("Satu tim, dari ide sampai rilis" → "dari ide sampai rilis"). */
function GradientHeading({ text }: { text: string }) {
  const m = /^(.{8,}?)([,:—–]\s+)(.{6,})$/.exec(text)
  if (!m) return <>{text}</>
  return <>{m[1]}{m[2].trim() === "," ? "," : ` ${m[2].trim()}`} <span className="text-gradient">{m[3]}</span></>
}

/** Small pill above a heading, with a pulsing dot. */
export function Eyebrow({ children, onPanel = false }: { children: React.ReactNode; onPanel?: boolean }) {
  return (
    <span className={cn("inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold tracking-wide", onPanel ? "panel-chip" : "border border-primary/20 bg-primary/5 text-primary")}>
      <span className="relative flex size-2" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      {children}
    </span>
  )
}

export function HeroSection({ data, look, id }: BlockProps) {
  const align = str(data.alignment)
  const visual = obj(data.visual)
  const image = data.variant === "text" ? null : mediaUrl(visual.image)
  const H = id === "b0" ? "h1" : "h2"
  const centered = align === "center" || !image
  return (
    <section className="agency-panel rounded-3xl px-6 py-14 md:px-12 md:py-20 lg:py-24">
      <div className={cn("grid items-center gap-12", image && "lg:grid-cols-[1.05fr_1fr]")}>
        <div className={cn("cms-block flex flex-col gap-6", centered && "mx-auto max-w-3xl items-center text-center")}>
          {str(data.eyebrow) && <Eyebrow onPanel>{str(data.eyebrow)}</Eyebrow>}
          {str(data.heading) && (
            <H className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance md:text-6xl">
              <GradientHeading text={str(data.heading)} />
            </H>
          )}
          {hasText(data.description) && <p className="panel-muted max-w-xl text-pretty text-lg md:text-xl"><CmsText value={data.description} /></p>}
          <div className={cn("flex flex-wrap gap-3 pt-2", centered && "justify-center")}>
            <Action value={data.primary_action} look={look} className="h-12 px-6 text-base shadow-lg shadow-primary/30" />
            <Action value={data.secondary_action} look={look} secondary className="panel-ghost h-12 px-6 text-base" />
          </div>
        </div>
        {image && (
          <div className="relative">
            {/* Glow behind the "window" */}
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary/30 blur-3xl" aria-hidden />
            <figure className="panel-chip overflow-hidden rounded-2xl p-2 shadow-2xl">
              <div className="flex items-center gap-1.5 px-2 pt-1 pb-2" aria-hidden>
                <span className="size-2.5 rounded-full bg-destructive/80" />
                <span className="size-2.5 rounded-full bg-chart-4" />
                <span className="size-2.5 rounded-full bg-chart-2" />
              </div>
              <img src={image} alt={str(visual.alt)} className="aspect-[4/3] w-full rounded-xl object-cover" style={{ objectPosition: str(visual.object_position) || undefined }} />
            </figure>
          </div>
        )}
      </div>
    </section>
  )
}

/** Stats as big gradient numbers in one bordered strip. */
export function StatsSection({ data }: BlockProps) {
  const items = list(data.items).filter((s) => str(s.value))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-8">
      <SectionHeading value={data.intro} />
      <dl className={cn("grid overflow-hidden rounded-2xl border bg-card sm:grid-cols-2", items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {items.map((stat, i) => (
          <div key={i} className="flex flex-col gap-2 border-b p-6 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-r lg:border-b-0 lg:last:border-r-0 md:p-8">
            <dt className="order-2 font-semibold">{str(stat.label)}</dt>
            <dd className="text-gradient order-1 font-display text-4xl font-extrabold tracking-tight tabular-nums md:text-5xl">{str(stat.value)}</dd>
            {hasText(stat.description) && <dd className="order-3 text-sm text-muted-foreground"><CmsText value={stat.description} /></dd>}
          </div>
        ))}
      </dl>
      {str(data.period) && <p className="text-sm text-muted-foreground">{str(data.period)}</p>}
    </section>
  )
}

/** Closing call to action on the dark panel. */
export function CtaBanner({ data, look }: BlockProps) {
  if (!str(data.heading) && !hasText(data.body)) return null
  return (
    <section className="agency-panel rounded-3xl px-6 py-14 text-center md:px-12 md:py-20">
      <div className="cms-block mx-auto flex max-w-2xl flex-col items-center gap-5">
        {str(data.heading) && <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance md:text-5xl"><GradientHeading text={str(data.heading)} /></h2>}
        {hasText(data.body) && <p className="panel-muted text-pretty text-lg"><CmsText value={data.body} /></p>}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Action value={data.primary_action} look={look} className="h-12 px-6 text-base shadow-lg shadow-primary/30" />
          <Action value={data.secondary_action} look={look} secondary className="panel-ghost h-12 px-6 text-base" />
        </div>
      </div>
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
