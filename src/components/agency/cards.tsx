import Link from "next/link"
import { ArrowUpRight, Briefcase, CalendarDays, Clock, MapPin, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import { toRoute } from "@/lib/route"
import { plainText } from "@/lib/sanitize"
import {
  AGENCY_TYPES, DIVISION, EMPLOYMENT, INSIGHT_CATEGORY, LOCATION, SECTOR,
  entryHref, isOpen, labelOf, longDate, relationRecord, rupiah, tagList,
} from "@/lib/agency/format"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { MediaImage } from "@/components/sacms/media"
import { CmsIcon, str } from "@/components/sacms/blocks/shared"

// Cards for the agency Content Types. shadcn parts and theme tokens only. A
// whole card is one link (the title's ::after covers the card), so keyboard
// users tab once per card.

type Data = Record<string, unknown>
type H = "h2" | "h3"

const stretched = "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
const focusRing = "relative transition-[box-shadow,transform,border-color] duration-300 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0"

export function summaryOf(e: Data, ...fields: string[]): string {
  for (const f of fields) {
    const t = plainText(e[f])
    if (t) return t.length > 200 ? `${t.slice(0, 197).trimEnd()}…` : t
  }
  return ""
}

function CardLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return <>{children}</>
  return <Link href={toRoute(href)} className={stretched}>{children}</Link>
}

// ----------------------------------------------------------------- services

export function ServiceCard({ service, headingLevel = "h3" }: { service: Data; headingLevel?: H; index?: number }) {
  const href = entryHref(AGENCY_TYPES.services, service)
  const price = rupiah(service.price_from)
  const T = headingLevel
  return (
    <Card className={cn("group h-full gap-4", focusRing)}>
      <CardHeader className="gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[var(--brand-2)] text-primary-foreground shadow-lg shadow-primary/25 [&_svg]:size-5">
            <CmsIcon name={service.icon} />
          </span>
          <ArrowUpRight className="size-5 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
        </div>
        <CardTitle className="font-display text-xl leading-snug"><T><CardLink href={href}>{str(service.title)}</CardLink></T></CardTitle>
        {summaryOf(service, "summary") && <CardDescription className="text-base">{summaryOf(service, "summary")}</CardDescription>}
      </CardHeader>
      {(price || str(service.duration)) && (
        <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm">
          {price && <span><span className="text-muted-foreground">Mulai </span><strong className="font-semibold tabular-nums">{price}</strong></span>}
          {str(service.duration) && <span className="flex items-center gap-1.5 text-muted-foreground"><Clock className="size-4" aria-hidden />{str(service.duration)}</span>}
        </CardFooter>
      )}
    </Card>
  )
}

// ----------------------------------------------------------------- projects

export function ProjectCard({ project, headingLevel = "h3", large = false }: { project: Data; headingLevel?: H; large?: boolean }) {
  const href = entryHref(AGENCY_TYPES.projects, project)
  const cover = mediaUrl(project.cover)
  const sector = labelOf(SECTOR, project.sector)
  const location = labelOf(LOCATION, project.location)
  const T = headingLevel
  return (
    <article className={cn("group flex flex-col gap-4 rounded-2xl", focusRing, "hover:translate-y-0 hover:shadow-none")}>
      <div className="overflow-hidden rounded-2xl border bg-muted transition-shadow group-hover:shadow-xl group-hover:shadow-primary/10">
        {cover ? (
          <MediaImage url={cover} alt="" className={cn("rounded-none transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none", large ? "aspect-[16/10]" : "aspect-[4/3]")} />
        ) : <div className={large ? "aspect-[16/10]" : "aspect-[4/3]"} />}
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {sector && <Badge variant="secondary">{sector}</Badge>}
          {location && <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{location}</span>}
          {typeof project.year === "number" && <span className="tabular-nums">· {project.year}</span>}
        </div>
        <T className={cn("font-display font-semibold leading-snug text-balance", large ? "text-2xl md:text-3xl" : "text-xl")}>
          <CardLink href={href}>{str(project.title)}</CardLink>
          <ArrowUpRight className="ml-1 inline size-5 text-primary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
        </T>
        {str(project.client) && <p className="text-sm font-medium text-primary">{str(project.client)}</p>}
        {large && summaryOf(project, "summary") && <p className="text-pretty text-muted-foreground">{summaryOf(project, "summary")}</p>}
      </div>
    </article>
  )
}

// --------------------------------------------------------------------- team

export function TeamCard({ member, headingLevel = "h3" }: { member: Data; headingLevel?: H }) {
  const photo = mediaUrl(member.photo)
  const name = str(member.name)
  const T = headingLevel
  const skills = tagList(member.skills).slice(0, 3)
  return (
    <Card className="overflow-hidden pt-0">
      {photo ? (
        <MediaImage url={photo} alt={name ? `Foto ${name}` : ""} position="top" className="aspect-[4/5] rounded-none" />
      ) : (
        <div className="flex aspect-[4/5] items-center justify-center bg-secondary text-secondary-foreground"><UserRound className="size-12" aria-hidden /></div>
      )}
      <CardHeader className="gap-1.5">
        <CardTitle className="font-display text-lg leading-snug"><T>{name}</T></CardTitle>
        {str(member.role) && <CardDescription className="font-medium text-primary">{str(member.role)}</CardDescription>}
        {(labelOf(DIVISION, member.division) || str(member.home_base)) && (
          <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
            {labelOf(DIVISION, member.division) && <span>{labelOf(DIVISION, member.division)}</span>}
            {str(member.home_base) && <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{str(member.home_base)}</span>}
          </p>
        )}
      </CardHeader>
      {skills.length > 0 && (
        <CardContent className="flex flex-wrap gap-1.5">
          {skills.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
        </CardContent>
      )}
    </Card>
  )
}

// ----------------------------------------------------------------- insights

export function InsightCard({ insight, headingLevel = "h3", timeZone, featured = false }: { insight: Data; headingLevel?: H; timeZone: string; featured?: boolean }) {
  const href = entryHref(AGENCY_TYPES.insights, insight)
  const cover = mediaUrl(insight.cover)
  const author = relationRecord(insight.author)
  const date = longDate(insight.published_date, timeZone)
  const T = headingLevel
  return (
    <Card className={cn("group h-full overflow-hidden pt-0", focusRing, featured && "md:grid md:grid-cols-2 md:py-0")}>
      {cover && <MediaImage url={cover} alt="" className={cn("rounded-none", featured ? "aspect-[16/10] md:aspect-auto md:h-full" : "aspect-[16/10]")} />}
      <div className={cn("flex flex-col gap-4", featured && "md:justify-center md:py-8")}>
        <CardHeader className="gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {labelOf(INSIGHT_CATEGORY, insight.category) && <Badge variant="secondary">{labelOf(INSIGHT_CATEGORY, insight.category)}</Badge>}
            {date && <time dateTime={str(insight.published_date)}>{date}</time>}
          </div>
          <CardTitle className={cn("font-display leading-snug text-balance", featured ? "text-2xl md:text-3xl" : "text-lg")}><T><CardLink href={href}>{str(insight.title)}</CardLink></T></CardTitle>
          {summaryOf(insight, "excerpt", "content") && <CardDescription className="line-clamp-3 text-base">{summaryOf(insight, "excerpt", "content")}</CardDescription>}
        </CardHeader>
        {(author || typeof insight.reading_minutes === "number") && (
          <CardFooter className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {author && str(author.name) && <span>{str(author.name)}</span>}
            {typeof insight.reading_minutes === "number" && <span className="flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{insight.reading_minutes} menit baca</span>}
          </CardFooter>
        )}
      </div>
    </Card>
  )
}

// --------------------------------------------------------------------- jobs

export function JobRow({ job, timeZone, headingLevel = "h3" }: { job: Data; timeZone: string; headingLevel?: H }) {
  const href = entryHref(AGENCY_TYPES.jobs, job)
  const open = isOpen(job, new Date(), timeZone)
  const deadline = longDate(job.deadline, timeZone)
  const T = headingLevel
  return (
    <li className={cn("flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground md:flex-row md:items-center md:justify-between", focusRing)}>
      <div className="flex flex-col gap-1.5">
        <T className="font-display text-lg font-semibold"><CardLink href={href}>{str(job.title)}</CardLink></T>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {labelOf(DIVISION, job.division) && <span className="flex items-center gap-1"><Briefcase className="size-3.5" aria-hidden />{labelOf(DIVISION, job.division)}</span>}
          {str(job.location) && <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{str(job.location)}</span>}
          {deadline && <span className="flex items-center gap-1"><CalendarDays className="size-3.5" aria-hidden />Lamar sebelum {deadline}</span>}
        </p>
      </div>
      <div className="flex gap-2">
        {labelOf(EMPLOYMENT, job.employment) && <Badge variant="outline">{labelOf(EMPLOYMENT, job.employment)}</Badge>}
        <Badge variant={open ? "default" : "secondary"}>{open ? "Dibuka" : "Ditutup"}</Badge>
      </div>
    </li>
  )
}
