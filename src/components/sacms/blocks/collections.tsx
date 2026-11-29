import Link from "next/link"
import { Inbox } from "lucide-react"
import { cn } from "@/lib/utils"
import { mediaUrl } from "@/lib/sacms/content"
import { modules } from "@/lib/config"
import { clampInt, filterManual, loadFeed, type FeedItem } from "@/lib/sacms/feed"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { MediaImage } from "@/components/sacms/media"
import { DocumentList } from "./content"
import { EventCard } from "./organization"
import { FilterBar, ListPagination, readListState } from "./list-controls"
import {
  Action, ImageItem, LinkItem, SectionHeading, Title,
  formatDate, formatIDR, list, obj, safeHref, str,
  type BlockProps, type ButtonLook, type Data,
} from "./shared"
import { toRoute } from "@/lib/route"
import { CmsText, hasText } from "@/components/sacms/cms-text"

// Blocks that list things. Each can use hand-picked items, or, when its
// `feed` (collection-feed) is set to mode "collection", entries read from a
// Content Type. `filters` (filter-bar) and `pagination` (pagination-settings)
// work on both, through the URL. Empty and error use the block's own `state`
// (section-state) texts when the editor wrote them; an error is never shown
// as empty.

function StateEmpty({ state, look }: { state: Data; look: ButtonLook }) {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
        <EmptyTitle>{str(state.empty_title) || "Belum ada isi"}</EmptyTitle>
        {hasText(state.empty_message) && <EmptyDescription><CmsText value={state.empty_message} /></EmptyDescription>}
      </EmptyHeader>
      {obj(state.action).url ? <EmptyContent><Action value={state.action} look={look} /></EmptyContent> : null}
    </Empty>
  )
}

function StateError({ state, message }: { state: Data; message: string }) {
  return (
    <Alert variant="destructive">
      <AlertTitle>Daftar tidak bisa dimuat</AlertTitle>
      <AlertDescription>{str(state.error_message) || message}</AlertDescription>
    </Alert>
  )
}

function FeedCards({ items, columns = "md:grid-cols-3", showDate = true }: { items: FeedItem[]; columns?: string; showDate?: boolean }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", columns)}>
      {items.map((item, i) => (
        <Card key={i} className={cn("overflow-hidden", item.image && "pt-0")}>
          {item.image && <MediaImage url={item.image} alt="" className="aspect-video rounded-none" />}
          <CardHeader>
            {showDate && item.date && <CardDescription>{formatDate(item.date)}</CardDescription>}
            <CardTitle>
              <h3>{item.href ? <Link href={toRoute(item.href)} className="hover:underline">{item.title}</Link> : item.title}</h3>
            </CardTitle>
            {item.summary && <CardDescription className="line-clamp-3">{item.summary}</CardDescription>}
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}

/** Shared frame: heading, filter bar, items (manual or feed), pagination. */
async function Listing({
  props, manual, renderManual, columns, footerLink,
}: {
  props: BlockProps
  manual: Data[]
  renderManual: (items: Data[]) => React.ReactNode
  columns?: string
  footerLink?: unknown
}) {
  const { data, look, id, query } = props
  const state = obj(data.state)
  const listState = readListState(data, id, query)
  const feed = await loadFeed(data.feed, listState.query)

  let body: React.ReactNode
  let pager: React.ReactNode = null
  if (feed.status === "manual") {
    const { items, page } = filterManual(manual, listState.query)
    body = items.length > 0 ? renderManual(items) : <StateEmpty state={state} look={look} />
    pager = <ListPagination data={data} id={id} query={query} state={listState} page={page} />
  } else if (feed.status === "ok") {
    body = <FeedCards items={feed.items} columns={columns} />
    pager = <ListPagination data={data} id={id} query={query} state={listState} page={feed.page} />
  } else if (feed.status === "empty") {
    body = <StateEmpty state={state} look={look} />
  } else {
    body = <StateError state={state} message={feed.message} />
  }

  return (
    <section id={id} className="cms-block flex scroll-mt-20 flex-col gap-6">
      <SectionHeading value={data.intro} />
      <FilterBar data={data} id={id} query={query} />
      {body}
      {pager}
      {obj(footerLink).href ? <div><LinkItem value={footerLink} variant="outline" /></div> : null}
    </section>
  )
}

export function ArticleGrid(props: BlockProps) {
  return (
    <Listing props={props} footerLink={props.data.all_articles}
      manual={list(props.data.items).filter((a) => str(a.title))}
      renderManual={(items) => (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {items.map((a, i) => {
            const href = safeHref(obj(a.link).href)
            return (
              <Card key={i} className={cn("overflow-hidden", mediaUrl(obj(a.image).image) && "pt-0")}>
                <ImageItem value={a.image} className="aspect-video rounded-none" />
                <CardHeader>
                  <div className="mb-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    {str(a.category) && <Badge variant="secondary">{str(a.category)}</Badge>}
                    {formatDate(a.published_at)}
                  </div>
                  <CardTitle><h3>{href ? <Link href={toRoute(href)} className="hover:underline">{str(a.title)}</Link> : str(a.title)}</h3></CardTitle>
                  {hasText(a.summary) && <CardDescription className="line-clamp-3"><CmsText value={a.summary} /></CardDescription>}
                </CardHeader>
              </Card>
            )
          })}
        </div>
      )}
    />
  )
}

export function ProductGrid(props: BlockProps) {
  return (
    <Listing props={props} footerLink={props.data.all_products} columns="md:grid-cols-4"
      manual={list(props.data.items).filter((p) => str(p.name))}
      renderManual={(items) => (
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          {items.map((p, i) => (
            <Card key={i} className={cn("overflow-hidden", mediaUrl(obj(p.image).image) && "pt-0")}>
              <ImageItem value={p.image} className="aspect-square rounded-none" />
              <CardHeader>
                <CardTitle><h3>{str(p.name)}</h3></CardTitle>
                {hasText(p.summary) && <CardDescription className="line-clamp-2"><CmsText value={p.summary} /></CardDescription>}
                {str(p.price_label) && <p className="mt-1 font-semibold">{str(p.price_label)}</p>}
                {str(p.availability) && <Badge variant="outline" className="w-fit">{str(p.availability)}</Badge>}
              </CardHeader>
              <CardFooter className="mt-auto"><LinkItem value={p.link} /></CardFooter>
            </Card>
          ))}
        </div>
      )}
    />
  )
}

export function EventsSection(props: BlockProps) {
  return (
    <Listing props={props} footerLink={props.data.all_events}
      manual={list(props.data.events).filter((e) => str(e.title))}
      renderManual={(items) => (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((ev, i) => <EventCard key={i} ev={ev} look={props.look} />)}
        </div>
      )}
    />
  )
}

export function DirectorySection(props: BlockProps) {
  const grid = props.data.layout === "grid"
  return (
    <Listing props={props}
      manual={list(props.data.items).filter((c) => str(c.title))}
      renderManual={(items) =>
        grid ? (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {items.map((c, i) => (
              <Card key={i}>
                <CardHeader>
                  {str(c.label) && <Badge variant="secondary" className="mb-1 w-fit">{str(c.label)}</Badge>}
                  <CardTitle><h3>{str(c.title)}</h3></CardTitle>
                  {hasText(c.summary) && <CardDescription><CmsText value={c.summary} /></CardDescription>}
                </CardHeader>
                {obj(c.link).href ? <CardFooter className="mt-auto"><LinkItem value={c.link} /></CardFooter> : null}
              </Card>
            ))}
          </div>
        ) : (
          <ItemGroup className="gap-3">
            {items.map((c, i) => (
              <Item key={i} variant="outline">
                <ItemContent>
                  <ItemTitle>{str(c.title)}{str(c.label) && <Badge variant="secondary">{str(c.label)}</Badge>}</ItemTitle>
                  {hasText(c.summary) && <ItemDescription><CmsText value={c.summary} /></ItemDescription>}
                </ItemContent>
                <LinkItem value={c.link} />
              </Item>
            ))}
          </ItemGroup>
        )
      }
    />
  )
}

export function DocumentLibrary(props: BlockProps) {
  return (
    <Listing props={props}
      manual={list(props.data.documents).filter((d) => safeHref(mediaUrl(d.file)))}
      renderManual={(docs) => <DocumentList docs={docs} />}
    />
  )
}

/**
 * "starter-latest-posts": the newest (or featured) entries of the posts
 * Content Type. Which Content Type is a deploy setting, not content:
 * SACMS_POSTS_TYPE (and SACMS_POSTS_PATH for links). Without it, or when the
 * Content Type is empty, the block renders nothing.
 */
export async function LatestPosts({ data }: BlockProps) {
  if (data.enabled === false) return null
  const { postsType, postsPath } = modules()
  if (!postsType) return null
  const feed = await loadFeed(
    { mode: "collection", collection_slug: postsType, detail_path: postsPath ?? "", sort_field: "publishedAt", sort_direction: "desc" },
    { page: 1, pageSize: clampInt(data.limit, 1, 24, 3), filters: data.source === "featured" ? { featured: "true" } : {} },
  )
  if (feed.status === "empty" || feed.status === "manual") return null
  return (
    <section className="cms-block flex flex-col gap-6">
      {(str(data.heading) || hasText(data.description)) && (
        <div className="cms-block flex max-w-3xl flex-col gap-2">
          <Title text={data.heading} />
          {hasText(data.description) && <p className="text-muted-foreground"><CmsText value={data.description} /></p>}
        </div>
      )}
      {feed.status === "ok" ? <FeedCards items={feed.items} /> : <StateError state={{}} message={feed.message} />}
      {obj(data.all_posts).href ? <div><LinkItem value={data.all_posts} variant="outline" /></div> : null}
    </section>
  )
}

export function CafeMenuSection({ data }: BlockProps) {
  const items = list(data.items).filter((m) => str(m.name))
  if (items.length === 0) return null
  return (
    <section className="cms-block flex flex-col gap-6">
      <div className="cms-block flex max-w-3xl flex-col gap-2">
        <Title text={data.heading} />
        {hasText(data.description) && <p className="text-muted-foreground"><CmsText value={data.description} /></p>}
      </div>
      <ItemGroup className="grid gap-3 md:grid-cols-2">
        {items.map((m, i) => {
          const url = mediaUrl(obj(m.image).image)
          const tags = Array.isArray(m.dietary_labels) ? m.dietary_labels.filter((t): t is string => typeof t === "string" && !!t) : []
          return (
            <Item key={i} variant="outline" className={cn(m.unavailable === true && "opacity-60")}>
              {url && <img src={url} alt={str(obj(m.image).alt)} loading="lazy" data-slot="media" className="size-16 shrink-0 rounded-md object-cover" />}
              <ItemContent>
                <ItemTitle className="w-full justify-between">
                  <span>{str(m.name)}</span>
                  <span className="tabular-nums">{formatIDR(m.price)}</span>
                </ItemTitle>
                {hasText(m.description) && <ItemDescription><CmsText value={m.description} /></ItemDescription>}
                {(tags.length > 0 || m.unavailable === true) && (
                  <div className="flex flex-wrap gap-1">
                    {m.unavailable === true && <Badge variant="destructive">Habis</Badge>}
                    {tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
                  </div>
                )}
              </ItemContent>
            </Item>
          )
        })}
      </ItemGroup>
    </section>
  )
}
