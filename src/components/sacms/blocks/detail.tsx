import Link from "next/link"
import Form from "next/form"
import { Check, Clock, Globe, Receipt, Search } from "lucide-react"
import { mediaUrl } from "@/lib/sacms/content"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb as UiBreadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"
import { RichText } from "@/components/sacms/rich-text"
import { DocumentList } from "./content"
import {
  Action, CmsIcon, ImageItem, LinkItem, NewTabHint,
  formatDate, list, obj, phoneParts, safeHref, str,
  type BlockProps,
} from "./shared"
import { toRoute } from "@/lib/route"
import { CmsText, hasText } from "@/components/sacms/cms-text"

// Components SaCMS places on detail pages (an article, a product, a service)
// and navigation pieces. The starter has no detail routes in its base; these
// renderers are ready for one. Example, in app/artikel/[slug]/page.tsx:
//
//   <ArticleByline data={entry.byline} look={NO_LOOK} id="byline" query={{}} />

export function ArticleByline({ data }: BlockProps) {
  if (!str(data.author)) return null
  const authorHref = safeHref(obj(data.author_link).href)
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
      <span>
        Oleh{" "}
        {authorHref ? <Link href={toRoute(authorHref)} className="font-medium text-foreground hover:underline">{str(data.author)}</Link> : <span className="font-medium text-foreground">{str(data.author)}</span>}
      </span>
      {str(data.editor) && <span>Penyunting: {str(data.editor)}</span>}
      {str(data.published_at) && <time dateTime={str(data.published_at)}>{formatDate(data.published_at, { time: true })}</time>}
      {str(data.updated_at) && <span>Diperbarui <time dateTime={str(data.updated_at)}>{formatDate(data.updated_at, { time: true })}</time></span>}
    </div>
  )
}

export function ArticleNotes({ data }: BlockProps) {
  const sources = list(data.sources).filter((s) => str(s.name))
  const corrections = list(data.corrections).filter((c) => str(c.message))
  if (!sources.length && !corrections.length && !str(data.editor_note)) return null
  return (
    <aside className="flex flex-col gap-6 rounded-xl border p-6 text-sm">
      {corrections.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-semibold">Koreksi</h2>
          {corrections.map((c, i) => (
            <div key={i} className="flex flex-col gap-1">
              <time dateTime={str(c.corrected_at)} className="text-muted-foreground">{formatDate(c.corrected_at, { time: true })}</time>
              <RichText html={str(c.message)} />
            </div>
          ))}
        </div>
      )}
      {sources.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Sumber</h2>
          <ol className="flex list-decimal flex-col gap-1 pl-5">
            {sources.map((s, i) => {
              const url = safeHref(s.url)
              const title = str(s.reference_title)
              return (
                <li key={i}>
                  {str(s.name)}
                  {title && <>, {url ? <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{title}<NewTabHint /></a> : <em>{title}</em>}</>}
                  {str(s.accessed_on) && <span className="text-muted-foreground"> (diakses {formatDate(s.accessed_on)})</span>}
                </li>
              )
            })}
          </ol>
        </div>
      )}
      {str(data.editor_note) && (
        <div className="flex flex-col gap-2">
          <h2 className="font-semibold">Catatan redaksi</h2>
          <RichText html={str(data.editor_note)} className="text-muted-foreground" />
        </div>
      )}
    </aside>
  )
}

export function ProductDetails({ data }: BlockProps) {
  const photos = list(data.photos).filter((p) => mediaUrl(p.image))
  const specs = list(data.specs).filter((s) => str(s.name))
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {photos.length > 0 && (
        <Carousel opts={{ loop: photos.length > 1 }}>
          <CarouselContent>
            {photos.map((p, i) => <CarouselItem key={i}><ImageItem value={p} className="aspect-square" /></CarouselItem>)}
          </CarouselContent>
          {photos.length > 1 && (<><CarouselPrevious className="left-3" /><CarouselNext className="right-3" /></>)}
        </Carousel>
      )}
      <div className="flex flex-col gap-6">
        {hasText(data.summary) && <p className="text-lg text-muted-foreground"><CmsText value={data.summary} /></p>}
        {hasText(data.description) && <RichText html={str(data.description)} />}
        {specs.length > 0 && (
          <div className="rounded-xl border">
            <Table>
              <TableBody>
                {specs.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{str(s.name)}</TableCell>
                    <TableCell>{str(s.value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {str(data.shipping_note) && <RichText html={str(data.shipping_note)} className="text-sm text-muted-foreground" />}
        <LinkItem value={data.returns_link} />
      </div>
    </div>
  )
}

export function CommercePolicyLinks({ data }: BlockProps) {
  const links = ["shipping", "returns", "payment", "support"].map((k) => data[k]).filter((l) => safeHref(obj(l).href) && str(obj(l).label))
  if (links.length === 0) return null
  return (
    <nav aria-label="Kebijakan toko" className="flex flex-wrap gap-2">
      {links.map((l, i) => <LinkItem key={i} value={l} variant="outline" />)}
    </nav>
  )
}

export function ServiceDetail({ data, look }: BlockProps) {
  const reqs = list(data.requirements).filter((r) => str(r.title))
  const steps = list(data.steps).filter((s) => str(s.title))
  const contact = obj(data.contact)
  const phone = phoneParts(contact.phone)
  const email = str(contact.email)
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-8">
        {hasText(data.summary) && <p className="text-lg text-muted-foreground"><CmsText value={data.summary} /></p>}
        {str(data.eligibility) && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Siapa yang bisa mengajukan</h2>
            <RichText html={str(data.eligibility)} />
          </section>
        )}
        {reqs.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Persyaratan</h2>
            <ul className="flex flex-col gap-3">
              {reqs.map((r, i) => (
                <li key={i} className="flex gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">
                      {str(r.title)} {r.mandatory === true ? <Badge variant="secondary">Wajib</Badge> : <Badge variant="outline">Opsional</Badge>}
                    </span>
                    {hasText(r.description) && <span className="text-sm text-muted-foreground"><CmsText value={r.description} /></span>}
                    {obj(r.example).file ? <DocumentList docs={[obj(r.example)]} /> : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {steps.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Langkah</h2>
            <ol className="flex flex-col gap-4">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{str(s.title)}</span>
                    {str(s.instructions) && <RichText html={str(s.instructions)} className="text-sm text-muted-foreground" />}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      <Card className="h-fit">
        <CardHeader><CardTitle>Ringkasan layanan</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          {str(data.processing_time) && <p className="flex items-center gap-2"><Clock className="size-4" aria-hidden />{str(data.processing_time)}</p>}
          {str(data.fee_label) && <p className="flex items-center gap-2"><Receipt className="size-4" aria-hidden />{str(data.fee_label)}</p>}
          {(str(contact.name) || phone || email) && (
            <>
              <Separator />
              {str(contact.name) && <p className="font-medium">{str(contact.name)}</p>}
              {phone && <a href={`tel:${phone.digits}`} className="hover:underline">{phone.label}</a>}
              {email && /^[^\s@<>]+@[^\s@<>]+$/.test(email) && <a href={`mailto:${email}`} className="hover:underline">{email}</a>}
            </>
          )}
        </CardContent>
        {obj(data.action).url ? <CardFooter><Action value={data.action} look={look} className="w-full" /></CardFooter> : null}
      </Card>
    </div>
  )
}

export function Breadcrumbs({ data }: BlockProps) {
  if (!str(data.current_label)) return null
  const ancestors = list(data.ancestors).filter((a) => safeHref(a.href) && str(a.label))
  return (
    <UiBreadcrumb>
      <BreadcrumbList>
        {ancestors.map((a, i) => (
          <span key={i} className="contents">
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link href={toRoute(safeHref(a.href)!)}>{str(a.label)}</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </span>
        ))}
        <BreadcrumbItem><BreadcrumbPage>{str(data.current_label)}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </UiBreadcrumb>
  )
}

export function SidebarNavigation({ data }: BlockProps) {
  const menu = list(data.menu).filter((m) => str(m.label))
  if (menu.length === 0) return null
  return (
    <nav aria-label={str(data.heading) || "Navigasi samping"} className="flex flex-col gap-2 text-sm">
      {str(data.heading) && <p className="px-3 font-semibold">{str(data.heading)}</p>}
      <ul className="flex flex-col gap-1">
        {menu.map((m, i) => {
          const href = safeHref(m.href)
          const children = list(m.children).filter((c) => safeHref(c.href) && str(c.label))
          return (
            <li key={i}>
              {href ? (
                <Button asChild variant="ghost" className="w-full justify-start">
                  <Link href={toRoute(href)}><CmsIcon name={m.icon} />{str(m.label)}</Link>
                </Button>
              ) : (
                <p className="flex items-center gap-2 px-3 py-2 font-medium"><CmsIcon name={m.icon} className="size-4" />{str(m.label)}</p>
              )}
              {children.length > 0 && (
                <ul className="ml-4 flex flex-col gap-1 border-l pl-2">
                  {children.map((c, j) => <li key={j}><LinkItem value={c} variant="ghost" className="w-full justify-start" /></li>)}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** "search-box": a GET form to the editor's search page (action_path). */
export function SearchBox({ data, id }: BlockProps) {
  const action = safeHref(data.action_path)
  if (!action || !action.startsWith("/")) return null
  const param = /^[\w-]{1,30}$/.test(str(data.query_param)) ? str(data.query_param) : "q"
  return (
    // next/form prefetches the results page and navigates client-side.
    <Form action={toRoute(action)} role="search" className="flex max-w-xl flex-col gap-2">
      <Label htmlFor={`${id}-search`}>{str(data.label) || "Cari"}</Label>
      <div className="flex gap-2">
        <Input id={`${id}-search`} name={param} type="search" placeholder={str(data.placeholder) || undefined} />
        <Button type="submit"><Search />{str(data.submit_label) || "Cari"}</Button>
      </div>
    </Form>
  )
}

/** "language-switcher": links to the other language versions of the site. */
export function LanguageSwitcher({ data }: BlockProps) {
  const options = list(data.options).filter((o) => safeHref(o.href) && str(o.label) && /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(str(o.locale)))
  if (options.length === 0) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={str(data.label) || "Bahasa"}><Globe />{str(data.label) || "Bahasa"}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {options.map((o, i) => (
          <DropdownMenuItem key={i} asChild>
            <a href={safeHref(o.href)!} hrefLang={str(o.locale)} lang={str(o.locale)}>{str(o.label)}</a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Detail-page renderers by Component slug, for a custom route to use. */
export const DETAIL_BLOCKS: Record<string, (props: BlockProps) => React.ReactNode> = {
  "article-byline": ArticleByline,
  "article-notes": ArticleNotes,
  "product-details": ProductDetails,
  "commerce-policy-links": CommercePolicyLinks,
  "service-detail": ServiceDetail,
  breadcrumb: Breadcrumbs,
  "sidebar-navigation": SidebarNavigation,
  "search-box": SearchBox,
  "language-switcher": LanguageSwitcher,
}
