import type { Metadata } from "next"
import { projectsWith } from "@/lib/agency/api"
import { LOCATION, SECTOR, isOption } from "@/lib/agency/format"
import { str } from "@/components/sacms/blocks/shared"
import { EmptyState, ErrorState } from "@/components/sacms/state"
import { ProjectCard } from "@/components/agency/cards"
import { FilterChips, PageHeader, qs } from "@/components/agency/ui"

export const metadata: Metadata = {
  title: "Portofolio",
  description: "Studi kasus proyek merek, website, kampanye, dan dokumenter bersama klien di Nabire, Timika, dan seluruh Papua Tengah.",
  alternates: { canonical: "/portofolio" },
}

type Props = { searchParams: Promise<{ sektor?: string; lokasi?: string }> }

export default async function ProjectsPage({ searchParams }: Props) {
  const sp = await searchParams
  const sektor = isOption(SECTOR, sp.sektor) ? sp.sektor : ""
  const lokasi = isOption(LOCATION, sp.lokasi) ? sp.lokasi : ""
  const res = await projectsWith({ sector: sektor, location: lokasi })
  const filtered = Boolean(sektor || lokasi)
  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Portofolio" title="Karya yang lahir dari pesisir sampai pegunungan" description="Setiap proyek dimulai dari mendengar: pemilik usaha, aparat kampung, guru, dan warga yang akan memakai hasilnya." />
      <div className="flex flex-col gap-3">
        <FilterChips label="Saring menurut sektor" options={SECTOR} current={sektor} hrefFor={(v) => qs("/portofolio", { sektor: v, lokasi })} />
        <FilterChips label="Saring menurut lokasi" options={LOCATION} current={lokasi} hrefFor={(v) => qs("/portofolio", { sektor, lokasi: v })} />
      </div>
      {res.status === "error" && <ErrorState message={res.message} />}
      {res.status === "empty" && <EmptyState title={filtered ? "Belum ada karya untuk saringan ini" : "Belum ada karya"} description="Studi kasus yang sudah terbit akan tampil di sini." />}
      {res.status === "ok" && (
        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
          {res.items.map((p, i) => (
            <li key={str(p.id) || i} className={!filtered && i === 0 ? "md:col-span-2" : undefined}>
              <ProjectCard project={p} headingLevel="h2" large={!filtered && i === 0} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
