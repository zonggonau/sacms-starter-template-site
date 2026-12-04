import { AlertTriangle, CheckCircle2, FileText, Info, Megaphone, Quote } from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RichText } from "@/components/sacms/rich-text"
import { MediaImage } from "@/components/sacms/media"
import {
  Action, CmsIcon, ImageItem, LinkItem, NewTabHint, SectionHeading, Title,
  cardVariant, formatDate, gridCols, list, obj, safeHref, safeUrl, str,
  type BlockProps,
} from "./shared"
import { CmsText, hasText } from "@/components/sacms/cms-text"

// Content blocks from the SaCMS global catalog. Each one renders exactly the
// fields its Component defines; an empty field renders nothing.

export function HeroSection({ data, look }: BlockProps) {
  const align = str(data.alignment)
  const split = data.variant === "split" && mediaUrl(obj(data.visual).image)
  return (
    <section className={cn("grid gap-8", split && "md:grid-cols-2 md:items-center")}>
      <div className={cn("cms-block flex flex-col gap-4", align === "center" && "items-center text-center", align === "right" && "items-end text-right")}>
        {str(data.eyebrow) && <Badge variant="secondary">{str(data.eyebrow)}</Badge>}
        {str(data.heading) && <h2 className="text-4xl font-bold tracking-tight text-balance">{str(data.heading)}</h2>}
        {hasText(data.description) && <p className="text-lg text-muted-foreground"><CmsText value={data.description} /></p>}
        <div className="flex flex-wrap gap-3">
          <Action value={data.primary_action} look={look} />
          <Action value={data.secondary_action} look={look} secondary />
        </div>
      </div>
      {data.variant !== "text" && <ImageItem value={data.visual} className="aspect-video" />}
    </section>
  )
}

export function HeroCarousel({ data, look }: BlockProps) {
  const slides = list(data.slides).filter((s) => str(s.heading))
  if (slides.length === 0) return null
  return (
    <section aria-label={str(data.label) || undefined} aria-roledescription="carousel">
      <Carousel opts={{ loop: slides.length > 1 }} className="w-full">
        <CarouselContent>
          {slides.map((slide, i) => {
            const url = mediaUrl(obj(slide.visual).image)
            return (
              <CarouselItem key={i} aria-roledescription="slide" aria-label={`${i + 1} dari ${slides.length}`}>
                <div className="relative overflow-hidden rounded-xl">
                  {url && <MediaImage url={url} alt={obj(slide.visual).is_decorative ? "" : str(obj(slide.visual).alt)} position={obj(slide.visual).object_position} className="aspect-[21/9] rounded-none" />}
                  <div className={cn("cms-block flex flex-col gap-3 p-6", url && "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent pt-16 text-white")}>
                    <h2 className="text-3xl font-bold tracking-tight text-balance">{str(slide.heading)}</h2>
                    {hasText(slide.description) && <p className={cn("max-w-2xl", url ? "text-white/85" : "text-muted-foreground")}><CmsText value={slide.description} /></p>}
                    <div><Action value={slide.action} look={look} /></div>
                  </div>
                </div>
              </CarouselItem>
            )
          })}
        </CarouselContent>
        {slides.length > 1 && (
          <>
            <CarouselPrevious className="left-3" />
            <CarouselNext className="right-3" />
          </>
        )}
      </Carousel>
    </section>
  )
}

export function RichtextSection({ data }: BlockProps) {
  return (
    <section className="cms-block flex max-w-3xl flex-col gap-4">
      <Title text={data.heading} />
      {str(data.body) && <RichText html={str(data.body)} />}
    </section>
  )
}

export function TextMediaSection({ data, look }: BlockProps) {
  return (
    <section className="grid gap-8 md:grid-cols-2 md:items-center">
      <div className={cn("cms-block flex flex-col items-start gap-4", data.media_position === "left" && "md:order-2")}>
        <Title text={data.heading} />
        {str(data.body) && <RichText html={str(data.body)} />}
        <Action value={data.action} look={look} />
      </div>
      <ImageItem value={data.visual} />
    </section>
  )
}

export function CtaBanner({ data, look }: BlockProps) {
  return (
    <section>
      <Card className="items-center bg-muted/40 py-12 text-center md:py-16">
        <CardHeader className="cms-block w-full max-w-2xl justify-items-center gap-3">
          {str(data.heading) && <CardTitle><h2 className="text-2xl font-semibold tracking-tight text-balance md:text-4xl">{str(data.heading)}</h2></CardTitle>}
          {hasText(data.body) && <CardDescription className="text-pretty text-base md:text-lg"><CmsText value={data.body} /></CardDescription>}
        </CardHeader>
        <CardFooter className="flex flex-wrap justify-center gap-3">
          <Action value={data.primary_action} look={look} />
          <Action value={data.secondary_action} look={look} secondary />
        </CardFooter>
      </Card>
    </section>
  )
}

export function PromotionBanner({ data, look }: BlockProps) {
  // Optional run window: outside it the banner is not shown.
  const now = Date.now()
  const starts = Date.parse(str(data.starts_at))
  const ends = Date.parse(str(data.ends_at))
  if ((Number.isFinite(starts) && now < starts) || (Number.isFinite(ends) && now > ends)) return null
  const hasImage = !!mediaUrl(obj(data.image).image)
  return (
    <section>
      <Card className={cn("overflow-hidden py-0", hasImage && "md:grid md:grid-cols-2")}>
        <ImageItem value={data.image} className="h-full rounded-none" />
        <div className="cms-block flex flex-col justify-center gap-4 p-6 md:p-10">
          <Megaphone className="size-6 text-primary" aria-hidden />
          <Title text={data.heading} />
          {hasText(data.description) && <p className="text-muted-foreground"><CmsText value={data.description} /></p>}
          <div><Action value={data.action} look={look} /></div>
        </div>
      </Card>
    </section>
  )
}

export function FeatureGrid({ data }: BlockProps) {
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className={gridCols(data)}>
        {list(data.items).map((item, i) => (
          <Card key={i}>
            <CardHeader>
              <CmsIcon name={item.icon} className="mb-2 size-6 text-primary" />
              <CardTitle><h3>{str(item.title)}</h3></CardTitle>
              {hasText(item.description) && <CardDescription><CmsText value={item.description} /></CardDescription>}
            </CardHeader>
            {obj(item.link).href ? <CardFooter><LinkItem value={item.link} /></CardFooter> : null}
          </Card>
        ))}
      </div>
    </section>
  )
}

export function StatsSection({ data }: BlockProps) {
  const items = list(data.items).filter((s) => str(s.value))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      {str(data.period) && <p className="text-sm text-muted-foreground">{str(data.period)}</p>}
      <div className={cn("grid gap-4 grid-cols-2", items.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3")}>
        {items.map((stat, i) => (
          <Card key={i}>
            <CardHeader>
              <CardDescription>{str(stat.label)}</CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">{str(stat.value)}</CardTitle>
            </CardHeader>
            {(hasText(stat.description) || !!obj(stat.source).href) && (
              <CardContent className="flex flex-col items-start gap-2 text-sm text-muted-foreground">
                <CmsText value={stat.description} />
                <LinkItem value={stat.source} />
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </section>
  )
}

export function GallerySection({ data }: BlockProps) {
  const photos = list(data.photos).filter((p) => mediaUrl(p.image))
  if (photos.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className={gridCols(data)}>
        {photos.map((photo, i) => <ImageItem key={i} value={photo} className="aspect-square" />)}
      </div>
    </section>
  )
}

function ContentCards({ items, data }: { items: ReturnType<typeof list>; data: BlockProps["data"] }) {
  return (
    <div className={gridCols(data)}>
      {items.map((card, i) => {
        const v = cardVariant(data)
        return (
          <Card key={i} {...v} className={cn("overflow-hidden pt-0", v.className, !mediaUrl(obj(card.image).image) && "pt-6")}>
            <ImageItem value={card.image} className="aspect-video rounded-none" />
            <CardHeader>
              {str(card.label) && <Badge variant="secondary" className="mb-1 w-fit">{str(card.label)}</Badge>}
              <CardTitle><h3>{str(card.title)}</h3></CardTitle>
              {hasText(card.summary) && <CardDescription><CmsText value={card.summary} /></CardDescription>}
            </CardHeader>
            {obj(card.link).href ? <CardFooter className="mt-auto"><LinkItem value={card.link} /></CardFooter> : null}
          </Card>
        )
      })}
    </div>
  )
}

export function ContentCardGrid({ data }: BlockProps) {
  const items = list(data.items).filter((c) => str(c.title))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <ContentCards items={items} data={data} />
    </section>
  )
}

export function RelatedContent({ data }: BlockProps) {
  const items = list(data.items).filter((c) => str(c.title))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <Title text={data.heading} />
      <ContentCards items={items} data={{ columns_desktop: "3" }} />
    </section>
  )
}

export function LogoCloud({ data }: BlockProps) {
  const logos = list(data.items).filter((l) => mediaUrl(l.logo))
  if (logos.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className={cn(gridCols(data, "4"), "items-center")}>
        {logos.map((logo, i) => {
          const light = mediaUrl(logo.logo)!
          const dark = mediaUrl(logo.dark_logo)
          const href = safeUrl(logo.website)
          const img = (
            <>
              <img src={light} alt={str(logo.name)} loading="lazy" className={cn("mx-auto max-h-12 w-auto object-contain", dark && "dark:hidden")} />
              {dark && <img src={dark} alt={str(logo.name)} loading="lazy" className="mx-auto hidden max-h-12 w-auto object-contain dark:block" />}
            </>
          )
          return (
            <div key={i} className="flex items-center justify-center rounded-lg p-4">
              {href ? <a href={href} target="_blank" rel="noreferrer" aria-label={str(logo.name)}>{img}<NewTabHint /></a> : img}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function StepsSection({ data }: BlockProps) {
  const steps = list(data.items).filter((s) => str(s.title))
  if (steps.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <ol className="grid gap-4 md:grid-cols-2">
        {steps.map((step, i) => (
          <li key={i}>
            <Card className="h-full">
              <CardHeader className="flex flex-row items-start gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {str(step.icon) ? <CmsIcon name={step.icon} className="size-4" /> : i + 1}
                </span>
                <div className="flex flex-col gap-2">
                  <CardTitle><h3>{str(step.title)}</h3></CardTitle>
                  {str(step.instructions) && <RichText html={str(step.instructions)} className="text-sm text-muted-foreground" />}
                  <LinkItem value={step.link} />
                </div>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function TimelineSection({ data }: BlockProps) {
  const items = list(data.items).filter((t) => str(t.title))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <ol className="relative flex flex-col gap-8 border-l pl-6">
        {items.map((item, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[1.85rem] top-1.5 size-3 rounded-full border-2 border-background bg-primary" aria-hidden />
            <Badge variant="outline">{str(item.period)}</Badge>
            <h3 className="mt-2 text-lg font-semibold">{str(item.title)}</h3>
            {hasText(item.description) && <p className="mt-1 text-muted-foreground"><CmsText value={item.description} /></p>}
            <div className="mt-2"><LinkItem value={item.link} /></div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** YouTube / Vimeo links become privacy-friendly embeds; other http(s) URLs
 * play in a <video> element. */
function videoEmbed(raw: string): { kind: "iframe" | "video"; src: string } | null {
  const url = safeUrl(raw)
  if (!url || !/^https?:/i.test(url)) return null
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^www\./, "")
  const id = (s: string | null | undefined) => (s && /^[\w-]{6,20}$/.test(s) ? s : null)
  if (host === "youtube.com" || host === "m.youtube.com") {
    const v = id(u.searchParams.get("v")) ?? id(u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1])
    return v ? { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${v}` } : null
  }
  if (host === "youtu.be") {
    const v = id(u.pathname.slice(1))
    return v ? { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${v}` } : null
  }
  if (host === "vimeo.com") {
    const v = u.pathname.match(/^\/(\d{4,12})/)?.[1]
    return v ? { kind: "iframe", src: `https://player.vimeo.com/video/${v}?dnt=1` } : null
  }
  return { kind: "video", src: url }
}

export function VideoSection({ data }: BlockProps) {
  const embed = videoEmbed(str(data.video_url))
  if (!embed) return null
  const poster = mediaUrl(obj(data.poster).image) ?? undefined
  return (
    <section className="cms-block flex flex-col gap-4">
      <Title text={data.title} />
      <div className="aspect-video overflow-hidden rounded-xl border bg-muted">
        {embed.kind === "iframe" ? (
          <iframe src={embed.src} title={str(data.title) || "Video"} className="size-full" loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <video src={embed.src} poster={poster} controls preload="metadata" className="size-full object-cover" />
        )}
      </div>
      {hasText(data.caption) && <p className="text-sm text-muted-foreground"><CmsText value={data.caption} /></p>}
      {str(data.transcript) && (
        <Accordion type="single" collapsible className="rounded-xl border px-4">
          <AccordionItem value="transcript">
            <AccordionTrigger>Transkrip</AccordionTrigger>
            <AccordionContent><RichText html={str(data.transcript)} className="text-muted-foreground" /></AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </section>
  )
}

export function QuoteBlock({ data }: BlockProps) {
  if (!hasText(data.quote)) return null
  const who = [str(data.author), str(data.role)].filter(Boolean).join(", ")
  return (
    <section>
      <figure className="flex max-w-3xl flex-col gap-4 border-l-4 border-primary pl-6">
        <Quote className="size-6 text-primary" aria-hidden />
        <blockquote className="text-xl font-medium text-balance"><CmsText value={data.quote} /></blockquote>
        {(who || !!obj(data.source).href) && (
          <figcaption className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {who && <span>— {who}</span>}
            <LinkItem value={data.source} />
          </figcaption>
        )}
      </figure>
    </section>
  )
}

const TONE = {
  info: { Icon: Info, className: "border-info-foreground/20 bg-info text-info-foreground [&>[data-slot=alert-description]]:text-info-foreground/90" },
  success: { Icon: CheckCircle2, className: "border-success-foreground/20 bg-success text-success-foreground [&>[data-slot=alert-description]]:text-success-foreground/90" },
  warning: { Icon: AlertTriangle, className: "border-warning-foreground/20 bg-warning text-warning-foreground [&>[data-slot=alert-description]]:text-warning-foreground/90" },
  important: { Icon: AlertTriangle, className: "" },
} as const

export function Callout({ data, look }: BlockProps) {
  if (!str(data.title) && !str(data.body)) return null
  const key = (str(data.tone) in TONE ? str(data.tone) : "info") as keyof typeof TONE
  const { Icon, className } = TONE[key]
  return (
    <section className="max-w-3xl">
      <Alert variant={key === "important" ? "destructive" : "default"} className={className}>
        <Icon />
        {str(data.title) && <AlertTitle>{str(data.title)}</AlertTitle>}
        <AlertDescription className="flex flex-col items-start gap-3">
          {str(data.body) && <RichText html={str(data.body)} />}
          <Action value={data.action} look={look} />
        </AlertDescription>
      </Alert>
    </section>
  )
}

export function DataTable({ data }: BlockProps) {
  const columns = list(data.columns).map((c) => str(c.value))
  const rows = list(data.rows).map((r) => list(r.cells).map((c) => str(c.value)))
  if (columns.length === 0 && rows.length === 0) return null
  const stacked = data.mobile_layout === "stacked"
  return (
    <section className="cms-block flex flex-col gap-4">
      <Title text={data.heading} />
      <div className={cn("rounded-xl border", stacked && "hidden md:block")}>
        <Table>
          {(hasText(data.caption) || !!obj(data.source).href) && (
            <TableCaption className="pb-4">
              <CmsText value={data.caption} /> <LinkItem value={data.source} />
            </TableCaption>
          )}
          <TableHeader>
            <TableRow>{columns.map((c, i) => <TableHead key={i}>{c}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((cells, r) => (
              <TableRow key={r}>{columns.map((_, c) => <TableCell key={c}>{cells[c] ?? ""}</TableCell>)}</TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {stacked && (
        <div className="flex flex-col gap-3 md:hidden">
          {rows.map((cells, r) => (
            <Card key={r} className="py-4">
              <CardContent className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                {columns.map((col, c) => (
                  <div key={c} className="contents">
                    <span className="text-muted-foreground">{col}</span>
                    <span>{cells[c] ?? ""}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  )
}

export function TabsSection({ data }: BlockProps) {
  const tabs = list(data.tabs)
    .map((t, i) => ({ key: str(t.key).replace(/[^\w-]/g, "") || `tab-${i}`, label: str(t.label), body: str(t.body) }))
    .filter((t) => t.label)
  if (tabs.length === 0) return null
  const initial = tabs.find((t) => t.key === str(data.initial_key))?.key ?? tabs[0].key
  return (
    <section className="cms-block flex flex-col gap-4">
      <Title text={data.heading} />
      <Tabs defaultValue={initial}>
        <TabsList className="flex-wrap">
          {tabs.map((t) => <TabsTrigger key={t.key} value={t.key}>{t.label}</TabsTrigger>)}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.key} value={t.key} className="pt-2">
            <RichText html={t.body} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}

export function SectionDivider({ data }: BlockProps) {
  const space = { small: "my-2", medium: "my-6", large: "my-12" }[str(data.spacing)] ?? "my-6"
  if (data.variant === "space") return <div aria-hidden className={space} />
  return <Separator className={space} />
}

export function QuickLinks({ data }: BlockProps) {
  const links = list(data.links).filter((l) => safeHref(l.href) && str(l.label))
  if (links.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-4">
      <Title text={data.heading} />
      <nav aria-label={str(data.heading) || "Tautan cepat"} className="flex flex-wrap gap-2">
        {links.map((link, i) => <LinkItem key={i} value={link} variant="outline" />)}
      </nav>
    </section>
  )
}

export function TableOfContents({ data }: BlockProps) {
  const items = list(data.items)
    .map((t) => ({ label: str(t.label), anchor: str(t.anchor).replace(/^#/, "").replace(/[^\w-]/g, "") }))
    .filter((t) => t.label && t.anchor)
  if (items.length === 0) return null
  return (
    <nav aria-label={str(data.heading) || "Daftar isi"} className="max-w-3xl">
      <Card className="gap-3 py-4">
        <CardHeader><CardTitle>{str(data.heading) || "Daftar isi"}</CardTitle></CardHeader>
        <CardContent>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
            {items.map((t, i) => (
              <li key={i}><a href={`#${t.anchor}`} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{t.label}</a></li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </nav>
  )
}

export function DownloadsSection({ data }: BlockProps) {
  const docs = list(data.documents).filter((d) => safeHref(mediaUrl(d.file)))
  if (docs.length === 0) return null
  return (
    <section className="cms-block flex max-w-3xl flex-col gap-6">
      <SectionHeading value={data.intro} />
      <DocumentList docs={docs} />
    </section>
  )
}

/** A list of "document-item" rows. Shared with document-library. */
export function DocumentList({ docs }: { docs: ReturnType<typeof list> }) {
  return (
    <ItemGroup className="gap-3">
      {docs.map((doc, i) => (
        <Item key={i} variant="outline">
          <ItemMedia variant="icon"><FileText /></ItemMedia>
          <ItemContent>
            <ItemTitle>{str(doc.title)}</ItemTitle>
            {(hasText(doc.description) || str(doc.published_on)) && (
              <ItemDescription>
                <CmsText value={doc.description} />
                {hasText(doc.description) && str(doc.published_on) ? " · " : ""}
                {formatDate(doc.published_on)}
              </ItemDescription>
            )}
          </ItemContent>
          <ItemActions>
            <Button asChild variant="outline" size="sm">
              <a href={safeHref(mediaUrl(doc.file))!} target="_blank" rel="noreferrer">{str(doc.file_label) || "Unduh"}<NewTabHint /></a>
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}

export function FaqSection({ data }: BlockProps) {
  const items = list(data.items).filter((f) => str(f.question))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex max-w-3xl flex-col gap-6">
      <SectionHeading value={data.intro} />
      <Accordion type="multiple" className="rounded-xl border px-4">
        {items.map((item, i) => (
          <AccordionItem key={i} value={`faq-${i}`}>
            <AccordionTrigger>{str(item.question)}</AccordionTrigger>
            <AccordionContent>
              {str(item.answer) && <RichText html={str(item.answer)} className="flex flex-col gap-2 text-muted-foreground" />}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
