import type { Metadata } from "next"
import { listInsights, siteTimeZone } from "@/lib/agency/api"
import { INSIGHT_CATEGORY, isOption } from "@/lib/agency/format"
import { str } from "@/components/sacms/blocks/shared"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { InsightCard } from "@/components/agency/cards"
import { FilterChips, PageHeader, Pager, qs } from "@/components/agency/ui"

export const metadata: Metadata = {
  title: "Wawasan",
  description: "Catatan studio tentang merek, website, pemasaran digital, dan dokumentasi di Papua Tengah.",
  alternates: { canonical: "/wawasan" },
}

type Props = { searchParams: Promise<{ kategori?: string; p?: string }> }

export default async function InsightsPage({ searchParams }: Props) {
  const sp = await searchParams
  const kategori = isOption(INSIGHT_CATEGORY, sp.kategori) ? sp.kategori : ""
  const page = Math.max(1, Math.min(500, Number.parseInt(String(sp.p ?? "1"), 10) || 1))
  const res = await listInsights(page, kategori || undefined)
  const tz = siteTimeZone()
  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Wawasan" title="Catatan dari studio" description="Yang kami pelajari dari proyek di lapangan, ditulis agar bisa langsung dipakai." />
      <FilterChips label="Saring menurut kategori" options={INSIGHT_CATEGORY} current={kategori} hrefFor={(v) => qs("/wawasan", { kategori: v })} />
      {res.status === "error" && <ErrorState message={res.message} />}
      {res.status === "empty" && <EmptyState title={kategori ? "Belum ada tulisan di kategori ini" : "Belum ada tulisan"} description="Tulisan yang sudah terbit akan tampil di sini." />}
      {res.status === "ok" && (
        <>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {res.items.map((n, i) => {
              const featured = page === 1 && i === 0 && !kategori
              return (
                <li key={str(n.id) || i} className={featured ? "md:col-span-2 lg:col-span-3" : undefined}>
                  <InsightCard insight={n} headingLevel="h2" timeZone={tz} featured={featured} />
                </li>
              )
            })}
          </ul>
          <Pager page={res.page} totalPages={res.totalPages} hrefFor={(p) => qs("/wawasan", { kategori, p })} />
        </>
      )}
    </div>
  )
}
