import Link from "next/link"
import Form from "next/form"
import { Search } from "lucide-react"
import { clampInt, FIELD_NAME, type FeedPage, type FeedQuery } from "@/lib/sacms/feed"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination"
import { list, obj, str, type Data } from "./shared"
import { toRoute } from "@/lib/route"

// Filter bar ("filter-bar") and pagination ("pagination-settings") for list
// blocks. Both work through the URL with plain links and a GET form, so they
// need no JavaScript and every state can be shared or bookmarked. Each block
// owns its own parameters, prefixed with its id ("b3-q", "b3-p", "b3-f-kategori"),
// so two lists on one page do not interfere.

export type Query = Record<string, string>

interface Group {
  label: string
  field: string
  options: { label: string; value: string }[]
}

function groups(filterBar: Data): Group[] {
  return list(filterBar.filters)
    .map((g) => ({
      label: str(g.label),
      field: str(g.field_slug),
      options: list(g.options).map((o) => ({ label: str(o.label) || str(o.value), value: str(o.value) })).filter((o) => o.value),
    }))
    .filter((g) => FIELD_NAME.test(g.field) && g.options.length > 0)
}

export interface ListState {
  query: FeedQuery
  mode: "pages" | "load_more"
  pageSize: number | null
  page: number
}

/** Reads this block's search, filters and page from the URL. Filter values
 * must be one of the options the editor defined. */
export function readListState(data: Data, id: string, query: Query): ListState {
  const bar = obj(data.filters)
  const pg = obj(data.pagination)
  const filters: Record<string, string> = {}
  for (const g of groups(bar)) {
    const value = query[`${id}-f-${g.field}`]
    if (value && g.options.some((o) => o.value === value)) filters[g.field] = value
  }
  const pageSize = pg.page_size != null && pg.page_size !== "" ? clampInt(pg.page_size, 1, 50, 0) || null : null
  const mode = pg.mode === "load_more" ? "load_more" : "pages"
  const page = clampInt(query[`${id}-p`], 1, 1000, 1)
  const search = Object.keys(bar).length ? (query[`${id}-q`] ?? "").slice(0, 100) : ""
  return {
    mode,
    pageSize,
    page,
    query: {
      search: search || undefined,
      filters,
      // Load more: keep page 1 and grow the page instead.
      ...(pageSize ? (mode === "load_more" ? { page: 1, pageSize: pageSize * page } : { page, pageSize }) : {}),
    },
  }
}

/** URL for this page with this block's params changed; other params kept. */
function hrefWith(query: Query, id: string, changes: Record<string, string | null>, anchor: string): string {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (!(k in changes)) params.set(k, v)
  for (const [k, v] of Object.entries(changes)) if (v) params.set(k, v)
  const qs = params.toString()
  return `?${qs}#${anchor}`
}

export function FilterBar({ data, id, query }: { data: Data; id: string; query: Query }) {
  const bar = obj(data.filters)
  if (Object.keys(bar).length === 0) return null
  const gs = groups(bar)
  const searchLabel = str(bar.search_label) || "Cari"
  const own = (k: string) => k === `${id}-q` || k === `${id}-p` || k.startsWith(`${id}-f-`)
  return (
    // next/form: client-side navigation to "/?<params>" without a full reload,
    // and the page keeps its scroll position. Plain GET form without JS.
    <Form action="/" scroll={false} role="search" className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-end">
      {/* Keep the other blocks' parameters. */}
      {Object.entries(query).filter(([k]) => !own(k)).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor={`${id}-q`}>{searchLabel}</Label>
        <Input id={`${id}-q`} name={`${id}-q`} type="search" defaultValue={query[`${id}-q`] ?? ""} placeholder={str(bar.placeholder) || undefined} />
      </div>
      {gs.map((g) => (
        <div key={g.field} className="flex flex-col gap-2">
          <Label htmlFor={`${id}-f-${g.field}`}>{g.label || g.field}</Label>
          <NativeSelect id={`${id}-f-${g.field}`} name={`${id}-f-${g.field}`} defaultValue={query[`${id}-f-${g.field}`] ?? ""}>
            <NativeSelectOption value="">Semua</NativeSelectOption>
            {g.options.map((o) => <NativeSelectOption key={o.value} value={o.value}>{o.label}</NativeSelectOption>)}
          </NativeSelect>
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="submit"><Search />{searchLabel}</Button>
        {Object.keys(query).some(own) && (
          <Button asChild variant="ghost">
            <Link href={toRoute(hrefWith(query, id, Object.fromEntries(Object.keys(query).filter(own).map((k) => [k, null])), id))}>
              {str(bar.reset_label) || "Atur ulang"}
            </Link>
          </Button>
        )}
      </div>
    </Form>
  )
}

export function ListPagination({ data, id, query, state, page }: { data: Data; id: string; query: Query; state: ListState; page: FeedPage }) {
  if (!state.pageSize) return null
  const pg = obj(data.pagination)
  const labels = obj(pg.labels)

  if (state.mode === "load_more") {
    if (page.total <= state.pageSize * state.page) return null
    return (
      <div className="flex justify-center">
        <Button asChild variant="outline">
          <Link href={toRoute(hrefWith(query, id, { [`${id}-p`]: String(state.page + 1) }, id))} scroll={false}>
            {str(pg.load_more_label) || "Muat lagi"}
          </Link>
        </Button>
      </div>
    )
  }

  if (page.totalPages <= 1) return null
  const current = page.page
  const to = (n: number) => hrefWith(query, id, { [`${id}-p`]: n > 1 ? String(n) : null }, id)
  const numbers = Array.from({ length: page.totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === page.totalPages || Math.abs(n - current) <= 1)
  return (
    <Pagination aria-label={str(labels.navigation_label) || "Navigasi halaman"}>
      <PaginationContent>
        {current > 1 && (
          <PaginationItem>
            <PaginationPrevious href={to(current - 1)} text={str(labels.previous_label) || undefined} />
          </PaginationItem>
        )}
        {numbers.map((n, i) => (
          <PaginationItem key={n}>
            {i > 0 && n - numbers[i - 1] > 1 ? <PaginationEllipsis /> : null}
            <PaginationLink href={to(n)} isActive={n === current}>{n}</PaginationLink>
          </PaginationItem>
        ))}
        {current < page.totalPages && (
          <PaginationItem>
            <PaginationNext href={to(current + 1)} text={str(labels.next_label) || undefined} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  )
}
