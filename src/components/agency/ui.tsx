import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { toRoute } from "@/lib/route"
import { sanitizeJsonLd } from "@/lib/agency/format"
import { Button } from "@/components/ui/button"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

// Small shared pieces of the agency pages. shadcn parts and theme tokens only.

/** Beranda › <parent> › <current>. */
export function Crumbs({ trail, current }: { trail: { href: string; label: string }[]; current: string }) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink asChild><Link href="/">Beranda</Link></BreadcrumbLink></BreadcrumbItem>
        {trail.map((t) => (
          <span key={t.href} className="contents">
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink asChild><Link href={toRoute(t.href)}>{t.label}</Link></BreadcrumbLink></BreadcrumbItem>
          </span>
        ))}
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage className="line-clamp-1">{current}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

/** schema.org JSON-LD; "<" is escaped so CMS text cannot close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: sanitizeJsonLd(data) }} />
}

/** Title block of a list page: a soft grid panel with the eyebrow pill. */
export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="relative isolate overflow-hidden rounded-3xl border bg-gradient-to-b from-accent/70 to-background px-6 py-10 md:px-10 md:py-14">
      <div className="agency-grid-bg absolute inset-0 -z-10" aria-hidden />
      <div className="flex max-w-3xl flex-col gap-4">
        {eyebrow && (
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />{eyebrow}
          </p>
        )}
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance md:text-5xl">{title}</h1>
        {description && <p className="text-pretty text-lg text-muted-foreground">{description}</p>}
        {children}
      </div>
    </header>
  )
}

/** A row of filter links (works without JavaScript). `value` "" is "Semua". */
export function FilterChips({ label, options, current, hrefFor }: {
  label: string
  options: { value: string; label: string }[]
  current: string
  hrefFor: (value: string) => string
}) {
  if (options.length < 2) return null
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {[{ value: "", label: "Semua" }, ...options].map((o) => {
        const active = o.value === current
        return (
          <Button key={o.value || "all"} asChild size="sm" variant={active ? "default" : "outline"} className={cn("rounded-full", !active && "bg-background")}>
            <Link href={toRoute(hrefFor(o.value))} aria-current={active ? "page" : undefined} scroll={false}>{o.label}</Link>
          </Button>
        )
      })}
    </nav>
  )
}

/** Previous / next page links with "Halaman x dari y". */
export function Pager({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (page: number) => string }) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Navigasi halaman" className="flex items-center justify-between gap-4 border-t pt-6">
      {page > 1 ? (
        <Button asChild variant="outline"><Link href={toRoute(hrefFor(page - 1))} rel="prev"><ChevronLeft aria-hidden />Sebelumnya</Link></Button>
      ) : <span />}
      <p className="text-sm text-muted-foreground">Halaman {page} dari {totalPages}</p>
      {page < totalPages ? (
        <Button asChild variant="outline"><Link href={toRoute(hrefFor(page + 1))} rel="next">Berikutnya<ChevronRight aria-hidden /></Link></Button>
      ) : <span />}
    </nav>
  )
}

/** One labelled fact (icon, label, value) in a <dl>. */
export function Fact({ icon, label, children }: { icon?: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border bg-card p-4 text-card-foreground [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-primary">
      {icon}
      <div className="flex min-w-0 flex-col">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="font-medium break-words">{children}</dd>
      </div>
    </div>
  )
}

/** Query-string helper: drops empty values. */
export function qs(base: string, params: Record<string, string | number | undefined>): string {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "" || (k === "p" && v === 1)) continue
    p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `${base}?${s}` : base
}
export const PROSE =
  "cms-reading max-w-3xl space-y-4 text-lg leading-relaxed [&_a]:text-primary [&_a]:underline [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:text-xl [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:font-display [&_blockquote]:text-xl [&_blockquote]:italic"
