import type { Metadata } from "next"
import Link from "next/link"
import Form from "next/form"
import { Search } from "lucide-react"
import { toRoute } from "@/lib/route"
import { readSiteSettings } from "@/lib/sacms/site"
import { searchSite } from "@/lib/sacms/search"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { obj, str } from "@/components/sacms/blocks/shared"
import { searchTarget } from "@/components/sacms/layout/header-search"
import { plainText } from "@/lib/sanitize"

// /cari: results for the header search (site-settings → search). Set the
// search-box's action_path to "/cari"; its query_param, label, placeholder,
// submit_label, results_heading and empty_message are used here.

export const metadata: Metadata = { title: "Pencarian", robots: { index: false } }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function SearchPage({ searchParams }: Props) {
  const [settings, params] = await Promise.all([readSiteSettings(), searchParams])
  const search = obj(settings.search)
  const param = searchTarget(search)?.param ?? "q"
  const raw = params[param]
  const query = (typeof raw === "string" ? raw : "").trim().slice(0, 100)
  const label = str(search.label) || "Cari"
  const heading = str(search.results_heading) || "Hasil pencarian"
  const result = query ? await searchSite(query) : null

  return (
    <section className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">{heading}</h1>
      <Form action="/cari" role="search" className="flex max-w-xl flex-col gap-2">
        <Label htmlFor="search-page-q">{label}</Label>
        <div className="flex gap-2">
          <Input id="search-page-q" name={param} type="search" defaultValue={query} placeholder={str(search.placeholder) || undefined} />
          <Button type="submit"><Search />{str(search.submit_label) || label}</Button>
        </div>
      </Form>

      {!query ? null : result?.status === "error" ? (
        <ErrorState message={result.message} />
      ) : result && result.hits.length === 0 ? (
        <EmptyState title={`Tidak ada hasil untuk "${query}"`} description={plainText(search.empty_message) || undefined} />
      ) : result ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{result.hits.length} hasil untuk &ldquo;{query}&rdquo;</p>
          <ItemGroup className="gap-3">
            {result.hits.map((hit, i) => (
              <Item key={i} asChild variant="outline">
                <Link href={toRoute(hit.href)}>
                  <ItemContent>
                    <ItemTitle>{hit.title}<Badge variant="secondary">{hit.typeName}</Badge></ItemTitle>
                    {hit.summary && <ItemDescription className="line-clamp-2">{hit.summary}</ItemDescription>}
                  </ItemContent>
                </Link>
              </Item>
            ))}
          </ItemGroup>
          {result.failed.length > 0 && <ErrorState message={`Sebagian sumber gagal dicari: ${result.failed.join("; ")}`} />}
        </div>
      ) : null}
    </section>
  )
}
