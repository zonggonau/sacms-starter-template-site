import { Check, Clock, Mail, MapPin, MessageCircle, Phone, Star, X, CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { RichText } from "@/components/sacms/rich-text"
import {
  Action, CmsIcon, ImageItem, LinkItem, NewTabHint, SectionHeading,
  cardVariant, formatDate, gridCols, list, num, obj, phoneParts, safeUrl, str,
  type BlockProps, type Data,
} from "./shared"
import { CmsText, hasText } from "@/components/sacms/cms-text"

function initials(text: string): string {
  return text.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?"
}

function Person({ name, sub, portrait }: { name: string; sub?: string; portrait?: unknown }) {
  const url = mediaUrl(obj(portrait).image)
  return (
    <div className="flex items-center gap-3">
      <Avatar>
        {url && <AvatarImage src={url} alt={obj(portrait).is_decorative ? "" : str(obj(portrait).alt) || name} />}
        <AvatarFallback>{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="text-sm font-medium">{name}</span>
        {sub && <span className="text-sm text-muted-foreground">{sub}</span>}
      </div>
    </div>
  )
}

export function ServicesSection({ data }: BlockProps) {
  const items = list(data.items).filter((s) => str(s.title))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className={gridCols(data)}>
        {items.map((s, i) => (
          <Card key={i} {...cardVariant(data)}>
            <CardHeader>
              <div className="mb-2 flex items-center justify-between gap-2">
                <CmsIcon name={s.icon} className="size-6 text-primary" />
                {str(s.status_label) && <Badge variant="secondary">{str(s.status_label)}</Badge>}
              </div>
              <CardTitle><h3>{str(s.title)}</h3></CardTitle>
              {hasText(s.summary) && <CardDescription><CmsText value={s.summary} /></CardDescription>}
            </CardHeader>
            <CardFooter className="mt-auto"><LinkItem value={s.link} /></CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}

export function TeamSection({ data }: BlockProps) {
  const people = list(data.items).filter((p) => str(p.name))
  if (people.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p, i) => {
          const url = mediaUrl(obj(p.portrait).image)
          return (
            <Card key={i} className="overflow-hidden pt-0">
              {url ? <ImageItem value={p.portrait} className="aspect-[4/3] rounded-none" /> : <div />}
              <CardHeader>
                <CardTitle><h3>{str(p.name)}</h3></CardTitle>
                <CardDescription>{str(p.role)}</CardDescription>
              </CardHeader>
              {(str(p.bio) || !!obj(p.profile_link).href) && (
                <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
                  {str(p.bio) && <RichText html={str(p.bio)} />}
                  <LinkItem value={p.profile_link} />
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </section>
  )
}

export function PortfolioSection({ data }: BlockProps) {
  const items = list(data.items).filter((p) => str(p.title))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((p, i) => (
          <Card key={i} className={cn("overflow-hidden", mediaUrl(obj(p.image).image) && "pt-0")}>
            <ImageItem value={p.image} className="aspect-video rounded-none" />
            <CardHeader>
              <div className="mb-1 flex flex-wrap gap-2">
                {str(p.category) && <Badge variant="secondary">{str(p.category)}</Badge>}
                {str(p.client) && <Badge variant="outline">{str(p.client)}</Badge>}
              </div>
              <CardTitle><h3>{str(p.title)}</h3></CardTitle>
              {hasText(p.summary) && <CardDescription><CmsText value={p.summary} /></CardDescription>}
            </CardHeader>
            {obj(p.link).href ? <CardFooter className="mt-auto"><LinkItem value={p.link} /></CardFooter> : null}
          </Card>
        ))}
      </div>
    </section>
  )
}

export function TestimonialsSection({ data }: BlockProps) {
  const items = list(data.items).filter((t) => hasText(t.quote) && str(t.name))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className={gridCols(data)}>
        {items.map((t, i) => (
          <Card key={i} {...cardVariant(data)}>
            <CardContent>
              <blockquote className="text-pretty">“<CmsText value={t.quote} />”</blockquote>
            </CardContent>
            <CardFooter className="mt-auto">
              <Person name={str(t.name)} sub={[str(t.role), str(t.organization)].filter(Boolean).join(", ")} portrait={t.portrait} />
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}

function Stars({ value }: { value: unknown }) {
  const n = Math.max(0, Math.min(5, Math.round(num(value) ?? 0)))
  return (
    <div className="flex gap-0.5" role="img" aria-label={`Rating ${n} dari 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden className={cn("size-4", i < n ? "fill-primary text-primary" : "text-muted-foreground/40")} />
      ))}
    </div>
  )
}

export function ReviewsSection({ data }: BlockProps) {
  const items = list(data.items).filter((r) => str(r.body) && str(r.reviewer))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((r, i) => (
          <Card key={i}>
            <CardHeader>
              <Stars value={r.rating} />
              {str(r.title) && <CardTitle className="mt-2"><h3>{str(r.title)}</h3></CardTitle>}
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground"><CmsText value={r.body} /></CardContent>
            <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium">{str(r.reviewer)}</span>
              <span className="flex items-center gap-2 text-muted-foreground">
                {formatDate(r.date)}
                <LinkItem value={r.source} />
              </span>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  )
}

export function PricingSection({ data, look }: BlockProps) {
  const plans = list(data.plans).filter((p) => str(p.name))
  if (plans.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className={cn(gridCols(data, plans.length >= 4 ? "4" : String(Math.max(plans.length, 1))), "items-stretch")}>
        {plans.map((plan, i) => {
          const featured = plan.featured === true
          const v = cardVariant(data)
          return (
            <Card key={i} {...v} className={cn(v.className, featured && "border-primary ring-2 ring-primary")}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle><h3>{str(plan.name)}</h3></CardTitle>
                  {featured && <Badge>Pilihan</Badge>}
                </div>
                {hasText(plan.description) && <CardDescription><CmsText value={plan.description} /></CardDescription>}
                <p className="mt-2">
                  <span className="text-3xl font-bold">{str(plan.price_label)}</span>
                  {str(plan.billing_period) && <span className="text-sm text-muted-foreground"> / {str(plan.billing_period)}</span>}
                </p>
              </CardHeader>
              {list(plan.features).length > 0 && (
                <CardContent>
                  <ul className="flex flex-col gap-2 text-sm">
                    {list(plan.features).filter((f) => str(f.label)).map((f, j) => {
                      const included = f.included !== false
                      return (
                        <li key={j} className={cn("flex gap-2", !included && "text-muted-foreground")}>
                          {included ? <Check className="size-4 shrink-0 text-primary" aria-hidden /> : <X className="size-4 shrink-0" aria-hidden />}
                          <span>
                            <span className="sr-only">{included ? "Termasuk: " : "Tidak termasuk: "}</span>
                            {str(f.label)}
                            {hasText(f.note) && <span className="text-muted-foreground"> · <CmsText value={f.note} /></span>}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </CardContent>
              )}
              <CardFooter className="mt-auto">
                <Action value={plan.action} look={featured ? look : { ...look, variant: "outline" }} className="w-full" />
              </CardFooter>
            </Card>
          )
        })}
      </div>
      {hasText(data.note) && <p className="text-sm text-muted-foreground"><CmsText value={data.note} /></p>}
    </section>
  )
}

const DAYS: Record<string, string> = { mon: "Senin", tue: "Selasa", wed: "Rabu", thu: "Kamis", fri: "Jumat", sat: "Sabtu", sun: "Minggu" }

function LocationCard({ loc }: { loc: Data }) {
  const contact = obj(loc.contact)
  const phone = phoneParts(contact.phone)
  const wa = phoneParts(contact.whatsapp)
  const email = str(contact.email)
  const point = obj(loc.point)
  const lat = num(point.lat)
  const lng = num(point.lng)
  const directions = safeUrl(loc.directions) ?? (lat !== null && lng !== null ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}` : null)
  const hours = list(loc.hours).filter((h) => DAYS[str(h.day)])
  return (
    <Card>
      <CardHeader>
        <CardTitle><h3>{str(loc.name)}</h3></CardTitle>
        <CardDescription className="flex gap-2 whitespace-pre-line"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /><CmsText value={loc.address} /></CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {str(contact.name) && <p className="font-medium">{str(contact.name)}</p>}
        {phone && <a href={`tel:${phone.digits}`} className="flex items-center gap-2 hover:underline"><Phone className="size-4" aria-hidden />{phone.label}</a>}
        {wa && <a href={`https://wa.me/${wa.digits.replace(/^\+/, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:underline"><MessageCircle className="size-4" aria-hidden />WhatsApp {wa.label}<NewTabHint /></a>}
        {email && /^[^\s@<>]+@[^\s@<>]+$/.test(email) && <a href={`mailto:${email}`} className="flex items-center gap-2 hover:underline"><Mail className="size-4" aria-hidden />{email}</a>}
        {hours.length > 0 && (
          <>
            <Separator />
            <div className="flex flex-col gap-1">
              <p className="flex items-center gap-2 font-medium"><Clock className="size-4" aria-hidden />Jam operasional</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted-foreground">
                {hours.map((h, i) => (
                  <div key={i} className="contents">
                    <dt>{DAYS[str(h.day)]}</dt>
                    <dd>
                      {h.closed === true ? "Tutup" : [str(h.opens_at), str(h.closes_at)].filter(Boolean).join("–")}
                      {hasText(h.note) && ` · $<CmsText value={h.note} />`}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </>
        )}
      </CardContent>
      {directions && (
        <CardFooter className="mt-auto">
          <Button asChild variant="outline" size="sm">
            <a href={directions} target="_blank" rel="noreferrer">Petunjuk arah<NewTabHint /></a>
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

export function ContactSection({ data, look }: BlockProps) {
  const locations = list(data.locations).filter((l) => str(l.name))
  if (locations.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      <div className="grid gap-4 md:grid-cols-2">
        {locations.map((loc, i) => <LocationCard key={i} loc={loc} />)}
      </div>
      <div><Action value={data.action} look={look} /></div>
    </section>
  )
}

export function MapSection({ data }: BlockProps) {
  const locations = list(data.locations).filter((l) => str(l.name))
  const first = locations.map((l) => obj(l.point)).find((p) => num(p.lat) !== null && num(p.lng) !== null)
  if (locations.length === 0) return null
  const height = Math.max(200, Math.min(800, num(data.height) ?? 360))
  let src: string | null = null
  if (first) {
    const lat = num(first.lat)!
    const lng = num(first.lng)!
    const d = 0.01
    src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d}%2C${lat - d}%2C${lng + d}%2C${lat + d}&layer=mapnik&marker=${lat}%2C${lng}`
  }
  return (
    <section className="cms-block flex flex-col gap-6">
      <SectionHeading value={data.intro} />
      {src && (
        <div className="overflow-hidden rounded-xl border" style={{ height }}>
          <iframe src={src} title={`Peta ${str(locations[0].name)}`} className="size-full" loading="lazy" referrerPolicy="no-referrer" />
        </div>
      )}
      {(data.show_list !== false || !src) && (
        <div className="grid gap-4 md:grid-cols-2">
          {locations.map((loc, i) => <LocationCard key={i} loc={loc} />)}
        </div>
      )}
    </section>
  )
}

const MODE: Record<string, string> = { onsite: "Di lokasi", online: "Daring", hybrid: "Hibrida" }

/** One "event-card". Used by events-section in manual mode. */
export function EventCard({ ev, look }: { ev: Data; look: BlockProps["look"] }) {
  const online = safeUrl(ev.online_url)
  return (
    <Card className={cn("overflow-hidden", mediaUrl(obj(ev.image).image) && "pt-0")}>
      <ImageItem value={ev.image} className="aspect-video rounded-none" />
      <CardHeader>
        <div className="mb-1 flex flex-wrap gap-2">
          {MODE[str(ev.event_mode)] && <Badge variant="secondary">{MODE[str(ev.event_mode)]}</Badge>}
        </div>
        <CardTitle><h3>{str(ev.title)}</h3></CardTitle>
        <CardDescription className="flex flex-col gap-1">
          <span className="flex items-center gap-2"><CalendarDays className="size-4" aria-hidden />
            {formatDate(ev.starts_at, { time: true, timeZone: ev.timezone })}
            {str(ev.ends_at) && ` – ${formatDate(ev.ends_at, { time: true, timeZone: ev.timezone })}`}
          </span>
          {str(ev.venue) && <span className="flex items-center gap-2"><MapPin className="size-4" aria-hidden />{str(ev.venue)}</span>}
        </CardDescription>
      </CardHeader>
      {hasText(ev.description) && <CardContent className="text-sm text-muted-foreground"><CmsText value={ev.description} /></CardContent>}
      <CardFooter className="mt-auto flex flex-wrap gap-2">
        <Action value={ev.action} look={look} />
        {online && <Button asChild variant="outline" size="sm"><a href={online} target="_blank" rel="noreferrer">Tautan acara<NewTabHint /></a></Button>}
      </CardFooter>
    </Card>
  )
}
