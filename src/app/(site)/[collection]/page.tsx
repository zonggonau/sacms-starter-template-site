import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { clampInt, loadFeed } from "@/lib/sacms/feed"
import { isDetailType } from "@/lib/sacms/entries"
import { getPage, pageSections } from "@/lib/sacms/pages"
import { readSiteSettings, siteSeo } from "@/lib/sacms/site"
import { mediaUrl } from "@/lib/sacms/content"
import { themeCss } from "@/lib/theme/settings"
import { PageSections } from "@/components/sacms/sections"
import { NO_LOOK, obj, str } from "@/components/sacms/blocks/shared"
import { Breadcrumbs, SidebarNavigation } from "@/components/sacms/blocks/detail"
import { toRoute } from "@/lib/route"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { MediaImage } from "@/components/sacms/media"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { formatDate } from "@/components/sacms/blocks/shared"
import { CmsText, hasText } from "@/components/sacms/cms-text"
import { plainText } from "@/lib/sanitize"

// One path segment, two meanings:
// - /<type>: the newest entries of a Content Type listed in SACMS_DETAIL_TYPES,
//   12 per page (?p=2).
// - /<slug>: a static page from the `pages` Content Type (lib/sacms/pages.ts).
// A detail type wins over a page with the same slug. Anything else is a 404.

const PAGE_SIZE = 12

type Props = { params: Promise<{ collection: string }>; searchParams: Promise<{ p?: string }> }

async function read({ params, searchParams }: Props) {
  const { collection } = await params
  if (!isDetailType(collection)) return { collection, page: 1, feed: null }
  const page = clampInt((await searchParams).p, 1, 1000, 1)
  const feed = await loadFeed(
    { mode: "collection", collection_slug: collection, sort_field: "publishedAt", sort_direction: "desc", detail_path: `/${collection}` },
    { page, pageSize: PAGE_SIZE },
  )
  return { collection, page, feed }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { collection, page, feed } = await read(props)
  if (!feed) return pageMetadata(collection)
  const name = feed.status === "ok" ? feed.typeName : collection
  return { title: page > 1 ? `${name} · halaman ${page}` : name, alternates: { canonical: `/${collection}` } }
}

/** SEO of a static page: its seo field, else its title and the intro's
 * description (or an optional summary field); the site's default image when it
 * has none. */
async function pageMetadata(slug: string): Promise<Metadata> {
  const result = await getPage(slug)
  if (result.status !== "ok") return {}
  const p = result.page
  const seo = obj(p.seo)
  const meta = obj(seo.metadata)
  const title = str(meta.meta_title) || str(p.title)
  const description = plainText(meta.meta_description) || plainText(obj(obj(pageSections(p)).intro).description) || plainText(p.summary) || plainText(p.content).slice(0, 200) || undefined
  const image = mediaUrl(meta.og_image) ?? siteSeo(await readSiteSettings()).image
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: str(seo.canonical_url) || `/${slug}` },
    ...(meta.no_index === true ? { robots: { index: false } } : {}),
    openGraph: {
      ...(str(seo.social_title) || title ? { title: str(seo.social_title) || title } : {}),
      ...(plainText(seo.social_description) || description ? { description: plainText(seo.social_description) || description } : {}),
      images: [image ? { url: image } : { url: "/og", width: 1200, height: 630 }],
    },
  }
}

/** A static page: its own intro (page-sections → intro) or else title and
 * summary, then its blocks. */
async function StaticPage({ slug }: { slug: string }) {
  const [result, settings] = await Promise.all([getPage(slug), readSiteSettings()])
  if (result.status === "error") return <ErrorState message={result.message} />
  if (result.status === "empty") notFound()
  const p = result.page
  const sections = obj(pageSections(p))
  const hasIntro = !!str(obj(sections.intro).heading)
  // Optional: breadcrumb (breadcrumb) and a side menu (sidebar-navigation).
  const sidebar = obj(p.sidebar)
  const hasSidebar = Array.isArray(sidebar.menu) && sidebar.menu.length > 0
  const body = (
    <article className="flex min-w-0 flex-col gap-10">
      {!hasIntro && (str(p.title) || hasText(p.summary)) && (
        <header className="cms-block flex max-w-3xl flex-col gap-3">
          {str(p.title) && <h1 className="text-4xl font-bold tracking-tight text-balance">{str(p.title)}</h1>}
          {hasText(p.summary) && <p className="text-lg text-muted-foreground"><CmsText value={p.summary} /></p>}
        </header>
      )}
      <PageSections value={sections} look={themeCss(settings).button} />
    </article>
  )
  return (
    <div className="flex flex-col gap-6">
      {obj(p.breadcrumb).current_label ? <Breadcrumbs data={obj(p.breadcrumb)} id="breadcrumb" look={NO_LOOK} query={{}} /> : null}
      {hasSidebar ? (
        <div className="grid gap-10 lg:grid-cols-[16rem_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start"><SidebarNavigation data={sidebar} id="sidebar" look={NO_LOOK} query={{}} /></aside>
          {body}
        </div>
      ) : body}
    </div>
  )
}

export default async function CollectionPage(props: Props) {
  const { collection, page, feed } = await read(props)
  if (!feed) return <StaticPage slug={collection} />
  if (feed.status === "error") return <ErrorState message={feed.message} />
  if (feed.status !== "ok") {
    return <EmptyState title="Belum ada entri" description={`Content Type "${collection}" belum punya entri yang terbit.`} />
  }
  const to = (n: number) => toRoute(n > 1 ? `/${collection}?p=${n}` : `/${collection}`)
  return (
    <section className="flex flex-col gap-8">
      <h1 className="text-4xl font-bold tracking-tight">{feed.typeName}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {feed.items.map((item, i) => (
          <Card key={i} className={item.image ? "overflow-hidden pt-0" : undefined}>
            {item.image && <MediaImage url={item.image} alt="" className="aspect-video rounded-none" />}
            <CardHeader>
              {item.date && <CardDescription>{formatDate(item.date)}</CardDescription>}
              <CardTitle>
                <h2>{item.href ? <Link href={toRoute(item.href)} className="hover:underline">{item.title || "Tanpa judul"}</Link> : item.title}</h2>
              </CardTitle>
              {item.summary && <CardDescription className="line-clamp-3">{item.summary}</CardDescription>}
            </CardHeader>
          </Card>
        ))}
      </div>
      {feed.page.totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            {page > 1 && <PaginationItem><PaginationPrevious href={to(page - 1)} /></PaginationItem>}
            {Array.from({ length: feed.page.totalPages }, (_, i) => i + 1).map((n) => (
              <PaginationItem key={n}><PaginationLink href={to(n)} isActive={n === page}>{n}</PaginationLink></PaginationItem>
            ))}
            {page < feed.page.totalPages && <PaginationItem><PaginationNext href={to(page + 1)} /></PaginationItem>}
          </PaginationContent>
        </Pagination>
      )}
    </section>
  )
}
